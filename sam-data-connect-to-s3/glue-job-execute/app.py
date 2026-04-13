import boto3

def _stringify_glue_args(d: dict) -> dict:
    out = {}
    for k, v in d.items():
        if isinstance(v, bool):
            out[k] = str(v).lower()           # True -> "true"
        else:
            out[k] = str(v)                   # numbers, etc.
    return out

def lambda_handler(event, context):
    region = event['region']
    startDate = event['startDate']
    bucket = event['s3Bucket']
    glueJobName = event['glueJobName']
    dedup = event['DeduplicateData']
    Unify = event['Unify']
    zipFiles = event['zipFiles']

    regionName = 'eu-west-1' if region == 'eu' else 'us-east-1'

    client = boto3.client('glue', region_name=regionName)

    raw_args = {
        "--JOB_DATE_PREFIX": f"s3://{bucket}/data-connect-raw-data/{startDate}/",
        "--JOB_OUT_PREFIX":  f"s3://{bucket}/results/{startDate}/",
        "--JOB_BUCKET":      bucket,
        "--DEDUPLICATE":     dedup,
        "--UNIFY": Unify,
        "--ZIP_FILES": zipFiles
    }

    response = client.start_job_run(
        JobName=glueJobName,
        Arguments=_stringify_glue_args(raw_args),
    )
    return response['JobRunId']

# event={
#   "DeduplicateData": True,
#   "region": "us",
#   "glueJobName": "data-connect-avro-to-csv-transform",
#   "s3Bucket": "heap-rs3-nyl",
#   "startDate": "2025/08/28"
# }
# lambda_handler(event,'')