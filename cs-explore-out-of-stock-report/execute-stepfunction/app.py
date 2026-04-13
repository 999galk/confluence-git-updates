import json
import boto3
import uuid
import sys
import requests
import datetime 
 

def lambda_handler(event, context):
    
    eventVariables = json.loads(event['Records'][0]['body'])
    print('event in execute step function:', eventVariables)
    
    #1 Parse Input
    environment = eventVariables['environment']
    region = eventVariables['region']
    regionName = "eu-west-1"
    
    if (region=="us") :
        regionName = 'us-east-1'
    application = eventVariables['application']
    

    #Get the appropiate value for the state machhine from Parameter store.
    # State machine name format: csexplore-sm-da-data-request-eu-dev
    outOfStockReportARN = 'arn:aws:states:{regionName}:162030959062:stateMachine:csexplore-sm-out-of-stock-report-{region}-{environment}'.format(regionName=regionName,region=region,environment=environment)

    input = { "status": 'started', "application": application,  "Input": eventVariables}

    # print(input)

    client = boto3.client('stepfunctions')

    
    try:

        response = client.start_execution(
            stateMachineArn=outOfStockReportARN,
            input=json.dumps(input)
        )

        print('step function exec response:', response)

    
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