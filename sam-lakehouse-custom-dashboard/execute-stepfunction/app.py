import json
import boto3
import sys
import datetime
from datetime import datetime, timedelta


def lambda_handler(event, context):

    region = event['region']
    regionName = 'us-east-1'
    if region == 'us':
        regionName = 'us-east-1'
    elif region == 'eu':
        regionName = 'eu-west-1'
    environment = event['environment']

    cronJson = event['input'] if (event.get('input') != None) else ""
    # CRON input key in empty, read from S3 file.
    if cronJson == "":

        # Define S3 client.
        s3 = boto3.client('s3', region_name=regionName)

        # Read file from S3.
        obj = s3.get_object(
            Bucket=event['S3BucketName'], Key=event['S3FileKey'])
        cronJson = json.loads(obj['Body'].read())

    if (cronJson.get('startDate') == None):
            if (cronJson.get('runType') == "Monthly"):
                # Run on previous month
                today = datetime.now()
                first_of_this_month = today.replace(day=1)
                last_of_prev_month = first_of_this_month - timedelta(days=1)
                first_of_prev_month = last_of_prev_month.replace(day=1)

                cronJson["startDate"] = first_of_prev_month.strftime("%Y-%m-%d")
                cronJson["endDate"] = last_of_prev_month.strftime("%Y-%m-%d")
            else:
                # runType is "Daily", Run on yesterday
                yesterday = datetime.now() - timedelta(days=1)
                cronJson['startDate'] = yesterday.strftime("%Y-%m-%d")
                cronJson['endDate'] = yesterday.strftime("%Y-%m-%d")
                 

    #Get the appropiate value for the state machhine from Parameter store.
    # State machine name format: csexplore-sm-da-data-request-eu-dev
    stateMachineARN = 'arn:aws:states:{regionName}:162030959062:stateMachine:lakehouse-custom-dashboard-{region}-{environment}'.format(regionName=regionName,region=region,environment=environment)

    input = {"Input": cronJson}

    client = boto3.client('stepfunctions')

    try:

        response = client.start_execution(
            stateMachineArn=stateMachineARN,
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
    
# event={
#   "region": "us",
#   "environment": "dev",
#   "input": {
#     "queryLakehouseData": True,
#     "refreshSPICEData": False,
#     "accountId": "21255",
#     "environment": "dev",
#     "aurora_db_name": "csexplore_merch_bose",
#     "queries": [
#       {
#         "query": "SELECT multiIf(device_id=1,'Desktop',device_id=2,'Mobile','other') AS Device_id,path AS URL,multiIf(arrayExists((x1,x2,x3)->x1=1 AND x2=7312937124474051473 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Email',arrayExists((x1,x2,x3)->x1=1 AND x2=1415524953233359558 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Social Media',arrayExists((x1,x2,x3)->x1=1 AND x2=10481872256810382498 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Paid Search',arrayExists((x1,x2,x3)->x1=1 AND x2=15826623043509310103 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Direct / No Referrer',arrayExists((x1,x2,x3)->x1=1 AND x2=15175967929348655616 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Natural Search',arrayExists((x1,x2,x3)->x1=1 AND x2=3030722074251685292 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Accenture-owned Domains ',arrayExists((x1,x2,x3)->x1=1 AND x2=15917481670722005873 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Job Boards',arrayExists((x1,x2,x3)->x1=1 AND x2=13939393945123529660 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Other Referrers',arrayExists((x1,x2,x3)->x1=1 AND x2=18232755943005964375 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Media Relations',arrayExists((x1,x2,x3)->x1=1 AND x2=2319683226865076539 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Display','Others') AS Traffic_source,multiIf(view_duration_msec/1000<=5,'0-5s',view_duration_msec/1000<=10,'5-10s',view_duration_msec/1000<=20,'10-20s',view_duration_msec/1000<=30,'20-30s',view_duration_msec/1000<=45,'30-45s',view_duration_msec/1000<=60,'45-1min',view_duration_msec/1000<=120,'1min-2mins',view_duration_msec/1000<=300,'2mins-5mins',view_duration_msec/1000>300,'5mins+','other') AS Active_time_spent,count(session_id) AS Number_of_sessions,round(sumIf(sign,((is_first)AND(is_last)))/sumIf(sign,is_first),2) AS Bounce_rate,sumIf(sign,is_first) AS Landers,round(toInt64(sum(sign*scroll_rate))/sumIf(sign,scroll_rate IS NOT NULL),2) AS Scroll_rate,multiIf(Active_time_spent='0-5s','1',Active_time_spent='5-10s','2',Active_time_spent='10-20s','3',Active_time_spent='20-30s','4',Active_time_spent='30-45s','5',Active_time_spent='45-1min','6',Active_time_spent='1min-2mins','7',Active_time_spent='2mins-5mins','8',Active_time_spent='5mins+','9','10') AS Order,formatDateTime(session_date,'%M %Y') AS Month FROM views WHERE project_id={project_id} AND session_date BETWEEN '{start_date}' AND '{end_date}' AND device_id IN (1,2) AND view_duration_msec>0 AND view_duration_msec<=1800000 GROUP BY device_id,URL,Month,Traffic_source,Active_time_spent ORDER BY device_id ASC,sum(Number_of_sessions) OVER (PARTITION BY device_id,URL) DESC,sum(Number_of_sessions) OVER (PARTITION BY device_id,URL,Traffic_source) DESC,Order ASC SETTINGS distributed_group_by_no_merge=0",
#         "aurora_db_table": "raw_data"
#       }
#     ],
#     "spiceDatasets": [
#       {
#         "name": "raw_data",
#         "dataSetId": "bb2568f9-4ef4-461f-9fa5-2491bed21aa0",
#         "ingestionType": "FULL_REFRESH"
#       }
#     ],
#     "region": "us",
#     "storageLocation": "us",
#     "projectId": 2493,
#     "runType":"Monthly"
#   }
# }
# lambda_handler(event,'')