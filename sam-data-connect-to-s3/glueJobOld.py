# glue_etl_avro_to_csv_per_table.py
# Glue 4.0 / Spark 3.x

import sys
import re
import boto3
from urllib.parse import urlparse
from pyspark.sql import SparkSession
import pyspark.sql.functions as F
from pyspark.sql import Window

# ---------------- Helpers ----------------

def ensure_trailing_slash(p: str) -> str:
    return p if p.endswith("/") else p + "/"

def list_all_objects(s3, bucket: str, prefix: str):
    token = None
    while True:
        kw = {"Bucket": bucket, "Prefix": prefix, "MaxKeys": 1000}
        if token: kw["ContinuationToken"] = token
        resp = s3.list_objects_v2(**kw)
        for obj in resp.get("Contents", []) or []:
            yield obj
        if not resp.get("IsTruncated"): break
        token = resp.get("NextContinuationToken")

def extract_table_from_key(full_key: str, base_prefix: str) -> str:
    if not base_prefix.endswith("/"): base_prefix += "/"
    if not full_key.startswith(base_prefix): return None
    rel = full_key[len(base_prefix):]
    parts = [p for p in rel.split("/") if p]
    if not parts: return None
    if parts[0].startswith("sync_") and len(parts) >= 2:
        return parts[1]
    return parts[0]

def safe_name(s: str) -> str:
    return re.sub(r"[^A-Za-z0-9_.-]+", "_", s).strip("_")

def list_part_objects(s3, bucket: str, prefix: str, ext: str):
    objs, token = [], None
    while True:
        kw = {"Bucket": bucket, "Prefix": prefix, "MaxKeys": 1000}
        if token: kw["ContinuationToken"] = token
        resp = s3.list_objects_v2(**kw)
        for o in resp.get("Contents", []) or []:
            k = o["Key"]
            if k.endswith(ext) and "/part-" in k:
                objs.append({"Key": k, "Size": o["Size"]})
        if not resp.get("IsTruncated"): break
        token = resp.get("NextContinuationToken")
    return objs

def looks_like_gzip(s3, bucket: str, key: str) -> bool:
    try:
        r = s3.get_object(Bucket=bucket, Key=key, Range="bytes=0-1")
        head = r["Body"].read(2)
        return len(head) == 2 and head[0] == 0x1F and head[1] == 0x8B
    except Exception:
        return False

def delete_prefix(s3, bucket: str, prefix: str):
    # Best-effort cleanup of a temporary prefix
    to_delete = []
    token = None
    while True:
        kw = {"Bucket": bucket, "Prefix": prefix, "MaxKeys": 1000}
        if token: kw["ContinuationToken"] = token
        resp = s3.list_objects_v2(**kw)
        keys = [{"Key": o["Key"]} for o in resp.get("Contents", []) or []]
        if keys:
            # S3 DeleteObjects supports up to 1000 per call
            s3.delete_objects(Bucket=bucket, Delete={"Objects": keys})
        if not resp.get("IsTruncated"): break
        token = resp.get("NextContinuationToken")

def parse_bool(x: str, default=False) -> bool:
    if x is None: return default
    return str(x).strip().lower() in ("1", "true", "t", "yes", "y")

# --------------- Dedup config ---------------

DEDUP_KEYS = {
    "users": ["user_id"],
    "user_migrations": ["from_user_id", "to_user_id"],
    "sessions": ["session_id"],
    "pageviews": ["event_id"],
}
LATEST_BY = {
    "users": ("last_modified", "desc"),
}

def choose_keys(table_name: str, columns: list[str]):
    base = DEDUP_KEYS.get(table_name)
    if base and all(k in columns for k in base):
        return base
    if table_name == "users" and "identity" in columns:
        return ["identity"]
    if table_name == "pageviews" and all(k in columns for k in ("session_id", "time")):
        return ["session_id", "time"]
    return None

def apply_dedup(table_name: str, df, enable: bool):
    if not enable:
        return df
    keys = choose_keys(table_name, df.columns)
    if not keys:
        print(f"[INFO] Dedup disabled for '{table_name}' (no suitable key columns).")
        return df
    latest_cfg = LATEST_BY.get(table_name)
    if latest_cfg and latest_cfg[0] in df.columns:
        ts_col, order = latest_cfg
        w = Window.partitionBy([F.col(k) for k in keys]) \
                  .orderBy(F.col(ts_col).desc() if order.lower()=="desc" else F.col(ts_col).asc())
        return (df.withColumn("_rn", F.row_number().over(w))
                  .where(F.col("_rn")==1)
                  .drop("_rn"))
    return df.dropDuplicates(keys)

# ---- Safe writer (never sets compression=None) ----
def write_single_file(df, out_path: str, gzip: bool):
    w = (df.coalesce(1)
           .write
           .mode("overwrite")
           .option("header", "true"))
    if gzip:
        w = w.option("compression", "gzip")
    w.csv(out_path)

# ---------------- Main ----------------

if __name__ == "__main__":
    args = dict(zip(sys.argv[1::2], sys.argv[2::2]))
    in_uri   = ensure_trailing_slash(args["--JOB_DATE_PREFIX"])
    out_uri  = ensure_trailing_slash(args["--JOB_OUT_PREFIX"])
    bucket   = args["--JOB_BUCKET"]

    # ZIP_FILES takes precedence; falls back to COMPRESSION_TYPE
    zip_files_flag = args.get("--ZIP_FILES")
    zip_files = parse_bool(zip_files_flag, default=None)
    comp_arg = args.get("--COMPRESSION_TYPE", "gzip").lower()
    if comp_arg not in ("gzip", "none"): comp_arg = "gzip"
    compression_mode = ("gzip" if zip_files else "none") if zip_files is not None else comp_arg
    gzip_out = (compression_mode == "gzip")

    dedup = parse_bool(args.get("--DEDUPLICATE"), default=False)

    s3 = boto3.client("s3")
    spark = (SparkSession.builder
             .appName("data-connect-avro-to-csv-per-table")
             .getOrCreate())

    parsed_in = urlparse(in_uri)
    in_bucket = parsed_in.netloc
    in_prefix = parsed_in.path.lstrip("/")

    # Base output prefix (no table subfolders for final files)
    parsed_out = urlparse(out_uri)
    out_bucket = parsed_out.netloc
    out_base_prefix = parsed_out.path.lstrip("/")   # results/YYYY/MM/DD/

    # 1) Group all Avro keys by table
    table_to_avro_keys = {}
    for obj in list_all_objects(s3, in_bucket, in_prefix):
        key = obj["Key"]
        if not key.lower().endswith(".avro"):
            continue
        table = extract_table_from_key(key, in_prefix)
        if not table:
            print(f"[WARN] Could not infer table for key: s3://{in_bucket}/{key}")
            continue
        table = safe_name(table)
        table_to_avro_keys.setdefault(table, []).append(f"s3://{in_bucket}/{key}")

    if not table_to_avro_keys:
        print(f"[WARN] No Avro files found under s3://{in_bucket}/{in_prefix}")
        spark.stop()
        sys.exit(0)

    # 2) For each table: read Avro, optional dedup, write to tmp subfolder, rename into base
    for table_name, avro_paths in sorted(table_to_avro_keys.items()):
        print(f"[INFO] Reading table '{table_name}' from {len(avro_paths)} Avro files")
        df = spark.read.format("avro").load(avro_paths)
        df = apply_dedup(table_name, df, enable=dedup)

        # Temporary staging (so we can pick the part file)
        tmp_out = f"{out_uri}_tmp/{table_name}/"
        # Always produce at least a header-only file
        if df.limit(1).count() == 0:
            empty_df = spark.createDataFrame(spark.sparkContext.emptyRDD(), df.schema)
            write_single_file(empty_df, tmp_out, gzip=gzip_out)
        else:
            write_single_file(df, tmp_out, gzip=gzip_out)

        # Find the single part we wrote
        tmp_parsed = urlparse(tmp_out)
        tmp_bucket = tmp_parsed.netloc
        tmp_prefix = tmp_parsed.path.lstrip("/")

        ext = ".csv.gz" if gzip_out else ".csv"
        candidates = list_part_objects(s3, tmp_bucket, tmp_prefix, ext)
        candidates.sort(key=lambda x: x["Size"], reverse=True)

        chosen_key = None
        for c in candidates:
            if c["Size"] == 0: 
                continue
            if gzip_out and not looks_like_gzip(s3, tmp_bucket, c["Key"]):
                continue
            chosen_key = c["Key"]; break

        if not chosen_key:
            print(f"[ERROR] No valid part found under s3://{tmp_bucket}/{tmp_prefix} for table '{table_name}' (ext={ext}).")
            # Leave tmp for debugging; continue
            continue

        # Final destination: directly under results/YYYY/MM/DD/
        final_key = f"{out_base_prefix}{table_name}{ext}"
        s3.copy_object(
            Bucket=out_bucket,
            CopySource={"Bucket": tmp_bucket, "Key": chosen_key},
            Key=final_key,
            MetadataDirective="REPLACE",
            ContentType=("application/gzip" if gzip_out else "text/csv")
        )

        # Clean up tmp prefix
        try:
            delete_prefix(s3, tmp_bucket, tmp_prefix)
        except Exception as e:
            print(f"[WARN] Could not cleanup tmp prefix {tmp_prefix}: {e}")

        print(f"[OK] Wrote s3://{out_bucket}/{final_key} (zip_files={gzip_out}, deduplicate={dedup}).")

    spark.stop()