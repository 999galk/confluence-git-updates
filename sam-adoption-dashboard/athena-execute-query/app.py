import boto3
from datetime import date, datetime, timedelta


def lambda_handler(event, context):
    try:
        region = event["region"]
        # aurora and athena table names are the same
        aurora_table_name = event['record']['auroraTable']
        # ssm = boto3.client('ssm', region_name="us-east-1")
        athena_db = event["athenaDb"]
        destS3Bucket = event['destS3Bucket']
        athena_output_location = f's3://{destS3Bucket}/athena_results/'
        # Extracting year, month, day
        date_str = event["record"]["date"]
        year, month, day = date_str.split('_')

        query = """select * from "{aurora_table_name}" where "partition_0" = '{year}' and "partition_1" = '{month}' and "partition_2" = '{day}'""".format(aurora_table_name=aurora_table_name,year=year,month=month,day=day)

        print('query:',query)

        regionName = 'us-east-1'
        if region == 'us':
            regionName = 'us-east-1'
        elif region == 'eu':
            regionName = 'eu-west-1'
                    
        athena = boto3.client('athena', region_name=regionName)

        #Athena Query Execution
        response = athena.start_query_execution(  QueryString=query,
            QueryExecutionContext={
                'Database': athena_db
            },
            ResultConfiguration={
                'OutputLocation': athena_output_location,
            }
        )
        return {"QueryExecutionId": response['QueryExecutionId']}
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function Catch state