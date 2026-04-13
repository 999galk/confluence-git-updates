import boto3

def lambda_handler(event, context):
    try:
        region = event['region']
        QueryExecutionId = event['QueryExecutionId']

        regionName = 'us-east-1'
        if region == 'us':
            regionName = 'us-east-1'
        elif region == 'eu':
            regionName = 'eu-west-1'
                
        athena = boto3.client('athena', region_name=regionName)
        print('athena:', athena)

        #Athena Query Status
        query_status = athena.get_query_execution( QueryExecutionId= QueryExecutionId)
        print('query_status:', query_status)
        
        return query_status['QueryExecution']['Status']['State']
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function Catch state