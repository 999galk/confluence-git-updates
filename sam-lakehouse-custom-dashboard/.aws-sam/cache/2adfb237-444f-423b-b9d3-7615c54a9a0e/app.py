import warnings
import boto3
from functions import connect_CH, get_query_results, writeAurora
import botocore.config

def lambda_handler(event, context):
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

# event = {
#   "environment": "prod",
#   "endDate": "2025-12-31",
#   "aurora_db_name": "csexplore_merch_bose",
#   "query": "SELECT multiIf(device_id=1,'Desktop',device_id=2,'Mobile','other') AS Device_id,path AS URL,multiIf(arrayExists((x1,x2,x3)->x1=1 AND x2=7312937124474051473 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Email',arrayExists((x1,x2,x3)->x1=1 AND x2=1415524953233359558 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Social Media',arrayExists((x1,x2,x3)->x1=1 AND x2=10481872256810382498 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Paid Search',arrayExists((x1,x2,x3)->x1=1 AND x2=15826623043509310103 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Direct / No Referrer',arrayExists((x1,x2,x3)->x1=1 AND x2=15175967929348655616 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Natural Search',arrayExists((x1,x2,x3)->x1=1 AND x2=3030722074251685292 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Accenture-owned Domains ',arrayExists((x1,x2,x3)->x1=1 AND x2=15917481670722005873 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Job Boards',arrayExists((x1,x2,x3)->x1=1 AND x2=13939393945123529660 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Other Referrers',arrayExists((x1,x2,x3)->x1=1 AND x2=18232755943005964375 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Media Relations',arrayExists((x1,x2,x3)->x1=1 AND x2=2319683226865076539 AND (x3=0 OR x3=1071),external_segments.provider,external_segments.external_hashed_id,external_segments.integration_id),'Display','Others') AS Traffic_source,multiIf(view_duration_msec/1000<=5,'0-5s',view_duration_msec/1000<=10,'5-10s',view_duration_msec/1000<=20,'10-20s',view_duration_msec/1000<=30,'20-30s',view_duration_msec/1000<=45,'30-45s',view_duration_msec/1000<=60,'45-1min',view_duration_msec/1000<=120,'1min-2mins',view_duration_msec/1000<=300,'2mins-5mins',view_duration_msec/1000>300,'5mins+','other') AS Active_time_spent,count(session_id) AS Number_of_sessions,round(sumIf(sign,((is_first)AND(is_last)))/sumIf(sign,is_first),2) AS Bounce_rate,sumIf(sign,is_first) AS Landers,round(toInt64(sum(sign*scroll_rate))/sumIf(sign,scroll_rate IS NOT NULL),2) AS Scroll_rate,multiIf(Active_time_spent='0-5s','1',Active_time_spent='5-10s','2',Active_time_spent='10-20s','3',Active_time_spent='20-30s','4',Active_time_spent='30-45s','5',Active_time_spent='45-1min','6',Active_time_spent='1min-2mins','7',Active_time_spent='2mins-5mins','8',Active_time_spent='5mins+','9','10') AS Order,formatDateTime(session_date,'%M %Y') AS Month FROM views WHERE project_id={project_id} AND session_date BETWEEN '{start_date}' AND '{end_date}' AND device_id IN (1,2) AND view_duration_msec>0 AND view_duration_msec<=1800000 GROUP BY device_id,URL,Month,Traffic_source,Active_time_spent ORDER BY device_id ASC,sum(Number_of_sessions) OVER (PARTITION BY device_id,URL) DESC,sum(Number_of_sessions) OVER (PARTITION BY device_id,URL,Traffic_source) DESC,Order ASC SETTINGS distributed_group_by_no_merge=0",
#   "aurora_db_table": "raw_data",
#   "storageLocation": "us",
#   "region": "us",
#   "projectId": 2493,
#   "startDate": "2025-12-01"
# }

# lambda_handler(event, '')