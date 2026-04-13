import json
import boto3
import uuid
import sys
import datetime

def lambda_handler(event, context):
    region = event['region']
    region_name = 'us-east-1' if region == 'us' else 'eu-west-1'
    environment = event['environment']
    if(event.get('startDate') == None):
        # Run on today
            today = datetime.datetime.now() 
            event['startDate'] = today.strftime("%Y/%m/%d")

    state_machine_arn = (
        f'arn:aws:states:{region_name}:162030959062:stateMachine:sam-data-connect-to-s3-{region}-{environment}'
    )

    transactionId = str(uuid.uuid1())

    input = {"TransactionId": transactionId, "Input": event}
    print('input:',input)
    client = boto3.client('stepfunctions')

    try:

        response = client.start_execution(
            stateMachineArn=state_machine_arn,
            name=transactionId,
            input=json.dumps(input)
        )

        print(response)

    # 2 return response of step functioin execution

        return {
            "statusCode": 200,
            "headers": {"content-type": "application/json"},
            "body":  '{"message sent": "true"}'
        }

    except:
        print("Unexpected error:", sys.exc_info()[0])

        return {
            "statusCode": 500,
            "headers": {"content-type": "application/json"},
            "body":  '{"message sent": "false"}'
        }

# event={
#     "s3Bucket": "heap-rs3-nyl",
#     "organizeData": True,
#     "environment": "dev",
#     "region": "us",
#     "runGlueJob": True,
#     "glueJobName": "data-connect-avro-to-csv-transform",
#     "DeduplicateData": True,
# }
# lambda_handler(event,'')