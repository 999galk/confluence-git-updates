# check_glue_job_status_and_list_outputs.py
import boto3

def _normalize_filters(lst):
    # keep non-empty strings; case-insensitive compare
    return [s.strip().lower() for s in lst or [] if isinstance(s, str) and s.strip()]

def _matches_any(name_lower: str, includes_lower: list[str]) -> bool:
    if not includes_lower:                      # no filters => include all
        return True
    return any(term in name_lower for term in includes_lower)

def _list_output_files(s3, bucket: str, out_prefix: str, includes_lower: list[str]) -> list[dict]:
    items, token = [], None
    while True:
        kw = dict(Bucket=bucket, Prefix=out_prefix, MaxKeys=1000)
        if token:
            kw["ContinuationToken"] = token
        resp = s3.list_objects_v2(**kw)
        for o in resp.get("Contents", []) or []:
            k = o["Key"]
            if "/_tmp/" in k:
                continue
            lk = k.lower()
            if not (lk.endswith(".csv") or lk.endswith(".csv.gz")):
                continue
            filename_lower = lk.rsplit("/", 1)[-1]         # just file name
            if _matches_any(filename_lower, includes_lower):
                items.append({"s3BucketName": bucket, "s3FileKey": k})
        if not resp.get("IsTruncated"):
            break
        token = resp.get("NextContinuationToken")
    return items

def lambda_handler(event, context):
    region = event["region"]
    glueJobName = event["glueJobName"]
    glueJobRunId = event["glueJobRunId"]

    s3_bucket = event.get("s3Bucket")
    start_date = event.get("startDate")  # "YYYY/MM/DD"
    out_prefix = f"results/{start_date}/" if start_date else None

    # NEW: optional filters
    tables_to_reorder = _normalize_filters(event.get("tablesToReorder"))

    regionName = "eu-west-1" if region == "eu" else "us-east-1"
    glue = boto3.client("glue", region_name=regionName, endpoint_url=f"https://glue.{regionName}.amazonaws.com")

    status = glue.get_job_run(JobName=glueJobName, RunId=glueJobRunId)
    state = status["JobRun"]["JobRunState"]

    result = {"state": state}

    if state == "SUCCEEDED" and s3_bucket and out_prefix:
        s3 = boto3.client("s3", region_name=regionName)
        result["outputs"] = _list_output_files(s3, s3_bucket, out_prefix, tables_to_reorder)

    return result