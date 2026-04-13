import boto3
import re
from datetime import datetime

s3 = boto3.client("s3")
SYNC_RE = re.compile(r"^sync_\d+/$")

def lambda_handler(event, context):
    bucket = event["s3Bucket"]
    start_date = event.get("startDate", "").strip()

    if not start_date:
        return {"moved": 0, "error": "startDate is required in YYYY/MM/DD format"}

    # Validate format
    try:
        datetime.strptime(start_date, "%Y/%m/%d")
    except ValueError:
        return {"moved": 0, "error": f"Invalid startDate format: {start_date}. Expected YYYY/MM/DD"}

    # Step 1: List all sync_xxxxx/ folders
    resp = s3.list_objects_v2(Bucket=bucket, Prefix="", Delimiter="/")
    sync_prefixes = [cp["Prefix"] for cp in resp.get("CommonPrefixes", []) if SYNC_RE.match(cp["Prefix"])]

    if not sync_prefixes:
        return {"moved": 0, "error": "No sync_xxxxx folders found"}

    # Step 2: Pick the latest one by LastModified
    def get_latest_modified(prefix):
        inner = s3.list_objects_v2(Bucket=bucket, Prefix=prefix, MaxKeys=1)
        return inner["Contents"][0]["LastModified"] if "Contents" in inner else datetime.min

    sync_prefixes.sort(key=get_latest_modified, reverse=True)
    src_prefix = sync_prefixes[0]

    # Step 3: Set ymd and target destination prefix
    ymd = start_date
    dst_prefix = f"data-connect-raw-data/{ymd}/"

    # Step 4: Pre-check for potential overwrite
    cont = None
    while True:
        page = (s3.list_objects_v2(Bucket=bucket, Prefix=src_prefix, ContinuationToken=cont)
                if cont else s3.list_objects_v2(Bucket=bucket, Prefix=src_prefix))
        for obj in page.get("Contents", []):
            key = obj["Key"]
            if key.endswith("/") or key.startswith("__MACOSX/"):
                continue

            new_key = dst_prefix + key[len(src_prefix):]

            # 🚨 Check if the destination file already exists
            try:
                s3.head_object(Bucket=bucket, Key=new_key)
                # If no exception, the object exists → abort
                return {
                    "moved": 0,
                    "error": f"Destination file already exists: {new_key}. Aborting to prevent overwrite.",
                    "src_prefix": src_prefix,
                    "dst_prefix": dst_prefix
                }
            except s3.exceptions.ClientError as e:
                if e.response['Error']['Code'] != '404':
                    raise  # re-raise unexpected errors

        if page.get("IsTruncated"):
            cont = page.get("NextContinuationToken")
        else:
            break

    # Step 5: Proceed with safe copy + delete
    moved = 0
    cont = None
    while True:
        page = (s3.list_objects_v2(Bucket=bucket, Prefix=src_prefix, ContinuationToken=cont)
                if cont else s3.list_objects_v2(Bucket=bucket, Prefix=src_prefix))
        for obj in page.get("Contents", []):
            key = obj["Key"]
            if key.endswith("/") or key.startswith("__MACOSX/"):
                continue
            new_key = dst_prefix + key[len(src_prefix):]
            s3.copy_object(Bucket=bucket, CopySource={"Bucket": bucket, "Key": key}, Key=new_key)
            s3.delete_object(Bucket=bucket, Key=key)
            moved += 1
        if page.get("IsTruncated"):
            cont = page.get("NextContinuationToken")
        else:
            break

    # Step 6: Delete empty sync folder marker
    try:
        s3.delete_object(Bucket=bucket, Key=src_prefix)
    except s3.exceptions.ClientError as e:
        if e.response['Error']['Code'] != 'NoSuchKey':
            raise

    return {
        "moved": moved,
        "src_prefix": src_prefix,
        "dst_prefix": dst_prefix,
        "extracted_date": ymd
    }

# Example test event:
# event = {
#     "s3Bucket": "data-connect-test-bucket",
#     "organizeData": True,
#     "environment": "dev",
#     "region": "eu",
#     "runGlueJob": True,
#     "glueJobName": "data-connect-avro-to-csv-transform",
#     "startDate": "2025/08/30"
# }
# lambda_handler(event, '')