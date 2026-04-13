import json
import requests
import boto3
from datetime import date, datetime, timedelta

# import debugpy
#     # Enable debugpy on all network interfaces within the docker containter (0.0.0.0) and on port 3000 that we'll connect to later with our IDE
# debugpy.listen(("0.0.0.0", 3000))
#     # Pause code execution until a debugger is connected
# debugpy.wait_for_client()

def lambda_handler(event, context):
    region = event['region']
    # s3BucketName = event['record']['bucket_name']
    # sourceKey = event['record']['object_key']
    # destKey = event['record']['new_key']
    glueJobName = event['glueJobName']
    # destS3BucketName=event['destS3Bucket']

    if glueJobName == 'Adoption convert array to table':
        Arguments = {
            '--SOURCE_BUCKET': event['record']['bucket_name'],
            '--SOURCE_KEY': event['record']['object_key'],
            '--DEST_BUCKET': event['destS3Bucket'],
            '--DEST_KEY': event['record']['new_key']
            }
    else:
        Arguments = {
            '--QueryExecutionId':event['QueryExecutionId'],
            '--region':region,
            '--auroraDb':event['auroraDb'],
            '--auroraTable':event['record']['auroraTable']
            }

    regionName = 'us-east-1'
    if region == 'us':
        regionName = 'us-east-1'
    elif region == 'eu':
        regionName = 'eu-west-1'

    #Start the pending Glue Jobs, pass in the appropiate parameters.

    client = boto3.client(
        'glue', 
        region_name=regionName, 
        endpoint_url=f'https://glue.{regionName}.amazonaws.com'
    )

    response = client.start_job_run(
               JobName = glueJobName,
               Arguments = Arguments )
    
    return response['JobRunId']