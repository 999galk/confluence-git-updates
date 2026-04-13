# start_reorder_columns_glue_job.py
import boto3
import re

def _stringify_glue_args(d: dict) -> dict:
    out = {}
    for k, v in d.items():
        if isinstance(v, bool):
            out[k] = str(v).lower()
        else:
            out[k] = str(v)
    return out


def lambda_handler(event, context):
    """
    Expects (from Map item + state input):
      region, projectId, glueJobName, s3BucketName, s3FileKey
    Returns:
      JobRunId (string)
    """
    region = event['region']
    project_name = event['projectName']
    glue_job_name = event['glueJobName']
    s3_bucket_name = event['s3BucketName']
    s3_file_key = event['s3FileKey']
    print('s3_file_key:', s3_file_key)
    # s3_file_key = "results/2025/10/29/heap_table_name_error_events_api_error.csv"
    match = re.search(r'/([^/]+)\.csv$', s3_file_key)
    table_name = match.group(1) if match else None
    print('table_name:',table_name)
    paramName = f'/data-connect/{project_name}/{table_name}/column_order'

    regionName = 'eu-west-1' if region == 'eu' else 'us-east-1'
    client = boto3.client('glue', region_name=regionName)

    raw_args = {
        '--JOB_NAME': glue_job_name,
        '--s3_input_path': s3_file_key,
        '--s3_bucket_name': s3_bucket_name,
        '--param_name': paramName
    }

    resp = client.start_job_run(
        JobName=glue_job_name,
        Arguments=_stringify_glue_args(raw_args),
    )
    return resp['JobRunId']
