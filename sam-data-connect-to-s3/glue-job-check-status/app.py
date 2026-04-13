import boto3

def lambda_handler(event, context):
    region = event['region'] 
    glueJobName = event['glueJobName'] 
    glueJobRunId = event['glueJobRunId'] 

    regionName = 'us-east-1'
    if region == 'eu':
        regionName = 'eu-west-1'

    #Get the status of the current pending glue job.
    glue = boto3.client('glue', region_name=regionName, endpoint_url=f'https://glue.{regionName}.amazonaws.com')

    status = glue.get_job_run(JobName=glueJobName, RunId=glueJobRunId)

    return status['JobRun']['JobRunState']

    


   
    




     
                    
 

   
 