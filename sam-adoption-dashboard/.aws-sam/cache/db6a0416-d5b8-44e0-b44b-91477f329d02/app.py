import boto3
from datetime import date, datetime, timedelta
 

# import debugpy
#     # Enable debugpy on all network interfaces within the docker containter (0.0.0.0) and on port 3000 that we'll connect to later with our IDE
# debugpy.listen(("0.0.0.0", 3000))
#     # Pause code execution until a debugger is connected
# debugpy.wait_for_client()

def lambda_handler(event, context):
    try:
        region = event['region']

        regionName = 'us-east-1'
        if region == 'us':
            regionName = 'us-east-1'
        elif region == 'eu':
            regionName = 'eu-west-1'

        crawlerName = event['record']['crawlerName']

        glue = boto3.client('glue', region_name=regionName)

        response = glue.start_crawler(Name=crawlerName)

        # print('Start crawler : crawler state:', response['Crawler']['State'])

        #Get Crawler Status
        # response = glue.get_crawler( Name='string')
        # response['Crawler']['State']  = 'READY'|'RUNNING'|'STOPPING'

        return response
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function Catch state
 