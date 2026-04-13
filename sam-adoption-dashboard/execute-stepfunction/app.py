import json
import boto3
import sys
import re
import os

def lambda_handler(event, context):
    
    print('event:', event)
    
    records = []
    
    # Extract params from the event
    regionName = event['regionName']
    region = 'eu' if regionName == 'eu-west-1' else 'us'
    environment = event['environment']
    
    # Extract bucket name and object key from the event
    bucket_name = event['bucket']
    object_key = event['key']
    
    # Skip processing if the file is already in the organized folder
    if "organized-data" in object_key:
        print(f"Skipping already organized file: {object_key}")
        return {
                "statusCode": 500,
                "headers": {"content-type": "application/json"},
                "body": '{"message sent": "false"}'
            }
    else:
        # Extract date and file type from the file name using regex
        match = re.match(r'(\d{4}_\d{2}_\d{2})_(adoption)__([a-z_]+)\.json', object_key)
        if not match:
            error_message = f"Skipping file with unsupported naming format: {object_key}"
            print(error_message)
            raise ValueError(error_message)
        
        date, category, file_type = match.groups()
        year, month, day = date.split('_')
        
        # Define the new folder structure
        new_key = f"organized-data/{file_type}/{year}/{month}/{day}"

        records.append({
            "bucket_name": bucket_name,
            "object_key": object_key,
            "date": date,
            "file_type": file_type,
            "new_key": new_key,
            "crawlerName":"snowflake-adoption-data-" + file_type.replace("_", "-"),
            "auroraTable":"adoption_" + file_type
        })
        
        # Get the appropriate value for the state machine from Parameter Store
        stepFuncARN = (
            f"arn:aws:states:{regionName}:162030959062:stateMachine:adoption-dashboard-sm-{region}-{environment}"
        )

        event['records'] = records
        input = {"Input": event}
        
        # input_data = {
        #     "status": "started",
        #     "Input": {
        #         "transactionId" : str(uuid.uuid1()),
        #         "regionName": regionName,
        #         "region": region,
        #         "environment": environment,
        #         "records": records,
        #         "glueJobName":event['glueJobName'],
        #         "runGlueJob":event['runGlueJob'],
        #         "runGlueCrawler":event['runGlueCrawler'],
        #         "queryAuroraData":event['queryAuroraData'],
        #         "auroraDb":event['auroraDb'],
        #         "auroraTable":event['auroraTable'],
        #         "athenaDb":event['athenaDb']
        #     }
        # }

        print('input:', input)

        client = boto3.client('stepfunctions')
    
        try:
            response = client.start_execution(
                stateMachineArn=stepFuncARN,
                input=json.dumps(input)
            )

            print('step function exec response:', response)

            return {
                "statusCode": 200,
                "headers": {"content-type": "application/json"},
                "body": '{"message sent": "true"}'
            }
            
        except Exception as e:
            print("Unexpected error:", e)

            return {
                "statusCode": 500,
                "headers": {"content-type": "application/json"},
                "body": '{"message sent": "false"}'
            }

# event={
#   "bucket": "snowflake-adoption-data",
#   "key": "2024_12_11_adoption__user_usage.json",
#   "regionName": "eu-west-1",
#   "region": "eu",
#   "environment": "dev",
#   "glueJobName": "Adoption convert array to table",
#   "runGlueJob": True,
#   "runGlueCrawler": True,
#   "queryAuroraData": True,
#   "auroraDb": "csexplore_adoption",
#   "athenaDb": "default",
#   "destS3Bucket": "snowflake-adoption-data-internal"
# }
# lambda_handler(event, '')
# event={
#   "Records": [
#     {
#       "eventVersion": "2.1",
#       "eventSource": "aws:s3",
#       "awsRegion": "eu-west-1",
#       "eventTime": "2024-12-11T12:34:56.000Z",
#       "eventName": "ObjectCreated:Put",
#       "userIdentity": {
#         "principalId": "AWS:ABCDEFGHIJKLMNO1234567"
#       },
#       "requestParameters": {
#         "sourceIPAddress": "192.0.2.0"
#       },
#       "responseElements": {
#         "x-amz-request-id": "C3D13FE58DE4C810",
#         "x-amz-id-2": "FMyUV3vjFx2tE6Fp3rBBiNWTB7IcA="
#       },
#       "s3": {
#         "s3SchemaVersion": "1.0",
#         "configurationId": "example-config-id",
#         "bucket": {
#           "name": "snowflake-adoption-data",
#           "ownerIdentity": {
#             "principalId": "EXAMPLE"
#           },
#           "arn": "arn:aws:s3:::snowflake-adoption-data"
#         },
#         "object": {
#           "key": "2024_12_11_adoption__user_usage.json",
#           "size": 51234,
#           "eTag": "d41d8cd98f00b204e9800998ecf8427e",
#           "sequencer": "0055AED6DCD90281E5"
#         }
#       }
#     }
#   ]
# }
# lambda_handler(event,'')