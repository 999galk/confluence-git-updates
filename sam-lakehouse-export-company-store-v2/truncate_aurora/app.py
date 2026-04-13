import boto3
from functions import *

def lambda_handler(event, context):
    try:
        #Parse event parameters
        region = event["region"]
        aurora_db_name = event['auroraDb']
        aurora_table_name = event['auroraTable']
        ssm = boto3.client('ssm', region_name="us-east-1")
        pages = event['pages']

        print("## DB CONNECTION to CH##")
        # connect to CH
        engineAurora = connect_Aurora(db_name=aurora_db_name,ssm=ssm, region=region)

        for page in pages:
            # Truncate tables to override data
            table = aurora_table_name + "_" + page
            print(f'Going to truncate table {table} to override with new data')
            result_truncate = truncate_table(engineAurora, aurora_db_name, table,region)
            print('result_truncate:', result_truncate)
        
        return True
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function 
    

# event={
#   "auroraTable": "page_kpis_by_url",
#   "environment": "dev",
#   "auroraDb": "csexplore_merch_auchan_pg_fabric",
#   "region": "us"
# }
# lambda_handler(event,'')