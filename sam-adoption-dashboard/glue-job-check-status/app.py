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
    glueJobName = event['glueJobName'] 
    glueJobRunId = event['glueJobRunId'] 

    regionName = 'us-east-1'
    if region == 'us':
        regionName = 'us-east-1'
    elif region == 'eu':
        regionName = 'eu-west-1'

    #Get the status of the current pending glue job.
    glue = boto3.client(
        'glue', 
        region_name=regionName, 
        endpoint_url=f'https://glue.{regionName}.amazonaws.com'
    )

    status = glue.get_job_run(JobName=glueJobName, RunId=glueJobRunId)
    #print(status['JobRun']['JobRunState'])

    return status['JobRun']['JobRunState']

    


   
    




     
                    
 

   
 