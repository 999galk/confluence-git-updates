import warnings
import boto3
import socket
import botocore.config
from functions import connect_CH, get_query_results, writeAurora

def lambda_handler(event, context):
    def can_connect(host, port, timeout=5):
        try:
            with socket.create_connection((host, port), timeout=timeout):
                return True, None
        except Exception as e:
            return False, str(e)

    ok, err = can_connect("csx-proxy-production.eu-west-1.csq.io", 3128, 5)
    print("Proxy TCP test:", ok, err)

    #Parse event parameters
    project_id = event["projectId"]
    region = event["region"]
    region_name="eu-west-1"
    if region == 'us':
        region_name = "us-east-1"
    startDate = event["startDate"]
    endDate = event["endDate"]
    environment=event['environment']
    aurora_db_name = event['aurora_db_name']
    aurora_db_table = event['aurora_db_table']
    query = event['query']

    no_proxy_cfg = botocore.config.Config(
        proxies={},  # force boto3 to ignore env proxy for this client
        connect_timeout=5,
        read_timeout=20,
        retries={"max_attempts": 3},
    )
    
    # Connect to AWS
    ssm = boto3.client('ssm', region_name=region_name, config=no_proxy_cfg)
    storageLocation = event["storageLocation"]
    
    #ignore warnings
    warnings.filterwarnings("ignore")

    print("## DB CONNECTION to CH##")
    engineCH = connect_CH(ssm=ssm, environment=environment, region=storageLocation)
    print('connected to CH')
    
    # Query DB for overall data on page groups
    result_db = get_query_results(engineCH, query,project_id,startDate,endDate)
    result_db = result_db.fillna(0)

    # Put query results into aurora DB
    if len(result_db.index) > 0:
        print('Query results:', result_db.head(10))
        writeAurora(ssm = ssm,db_name=aurora_db_name,region=region,table=aurora_db_table,results=result_db)
    else:
        print("Lakehouse query returned no records.")
        return {
            "statusCode": 500,
            "headers": {"content-type": "application/json"},
            "body":  '{"message": "Lakehouse query returned no records."}'
        }
    
    print(f'completed query')
    return True