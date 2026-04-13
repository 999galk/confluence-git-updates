import warnings
import boto3
from functions import *
from queries import *

def lambda_handler(event, context):
    try:
        warnings.filterwarnings("ignore")

        #Parse event parameters
        project_id = event["projectId"] 
        region = event["region"]
        environment=event['environment']
        athena_db_name = event['athenaDb']
        ssm = boto3.client('ssm', region_name="us-east-1")
        startDate = event['startDate']
        endDate = event['endDate']

        print('Daily run - getting daily data from Lakehouse')
        print("## DB CONNECTION to CH##")
        # connect to CH
        engineCH = connect_CH(ssm=ssm, environment=environment, region=region)
        print('engineCh:',engineCH)

        # QUERY 1 - viewsData
        print(f'Starting query 1/2 - viewsData')
        result_db = get_query_results_lakehouse(engineCH, viewsData, project_id, startDate,endDate)
        result_db = result_db.fillna(0)
        
        if len(result_db.index) > 0:
            print('viewsData results:', result_db.head(5))
            # result_db['session_id'] = result_db['session_id'].astype('str')
            print('result_db.dtypes:',result_db.dtypes)
            load_to_athena(ssm=ssm, region=region, db_name=athena_db_name, table='tcs_views', results=result_db)
        else:
            print(f'Clickhouse query returned no records.')
            raise Exception(f'Clickhouse query returned no records.')
        
        print(f'completed query 1/2 - viewsData')

        # QUERY 2 - currenciesRatesData
        print(f'Starting query 2/2 - currenciesRatesData')
        result_db = get_query_results_lakehouse(engineCH, currenciesRatesData, project_id, startDate,endDate)
        result_db = result_db.fillna(0)
        if len(result_db.index) > 0:
            print('currenciesRatesData results:', result_db.head(5))
            load_to_athena(ssm=ssm, region=region, db_name=athena_db_name, table='currencies_rates_dict', results=result_db)
        else:
            print(f'Clickhouse query returned no records.')
            raise Exception(f'Clickhouse query returned no records.')
        
        print(f'completed query 2/2 - currenciesRatesData')

        return True
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function 

# from datetime import datetime,timedelta
# from dateutil.relativedelta import relativedelta
# import time

# start = datetime(2025, 1, 1, 0)
# # finish = datetime(2024,7, 28, 0)
# finish = datetime(2025, 1, 7, 0)
# while start <= finish:
#     # Set endDate to be start + 1 month
#     end_date = start + relativedelta(days=1)

#     event={
#     "environment": "prod",
#     "endDate": start.strftime("%Y-%m-%d"),
#     "newMappingDict": {
#         "TOTAL": "LOCATE('/', path) > 0",
#         "HOMEPAGE": "(path = '/home' AND LOCATE('staging', prefix) = 0) OR (path = '/' AND LOCATE('staging', prefix) = 0) OR path = '/homepage'",
#         "ALL_PLPS_COMBINED": "FIND_IN_SET(10, custom_vars_view_position) > 0 AND JSON_UNQUOTE(JSON_EXTRACT(custom_vars_view_value, CONCAT('$[', FIND_IN_SET(10, custom_vars_view_position) - 1, ']'))) = 'category'",
#         "HIGH_LEVEL_PLPS": "path IN ('/top-of-bed', '/sheets', '/bedding-essentials', '/bath', '/apparel', '/kids-baby', '/home-decor', '/outdoor-living', '/all-sale')",
#         "TOP_11_MOST_VISITED_PLPS": "path IN ('/quilts-coverlets', '/duvet-covers', '/rifle-paper-co', '/sale-clearance', '/sheet-sets', '/comforters', '/all-towels', '/bath-mats-rugs', '/solid-comforters', '/pillows', '/outdoor-cushions-pillows')",
#         "ALL_PIPS_COMBINED": "(FIND_IN_SET(1, custom_vars_view_position) > 0 AND JSON_UNQUOTE(JSON_EXTRACT(custom_vars_view_value, CONCAT('$[', FIND_IN_SET(1, custom_vars_view_position) - 1, ']'))) IN ('ProductPage','product','pip')) OR (FIND_IN_SET(10, custom_vars_view_position) > 0 AND JSON_UNQUOTE(JSON_EXTRACT(custom_vars_view_value, CONCAT('$[', FIND_IN_SET(10, custom_vars_view_position) - 1, ']'))) = 'ProductPage') AND LOCATE('staging', prefix) = 0",
#         "TOP_11_PIPS": "path IN ('/legends-hotel-supima-wrinkle-free-sheet-set/50851L.html', '/company-cotton-percale-solid-sheet-set/50652L.html', '/lacrosse-rds-certified-down-comforter/C3F3.html', '/lacrosse-loftaire-down-alternative-comforter/C3J5.html', '/company-cotton-voile-lightweight-quilt/C3A3.html', '/company-cotton-turkish-cotton-bath-towel/VK37.html', '/400-thread-count-supima-percale-sheet-set/EC42-A18.html', '/legends-hotel-velvet-flannel-sheet-set/50805L.htm', '/best-rds-certified-european-down-soft-pillow/PP33.html', '/comforters/alberta-euro-down-comforter/C2Y1.html', '/hybrid-foam-coil-mattress/11192.html')",
#         "CART": "path = '/cart'",
#         "ALL_CONTENT_LANDING_PAGES": "LOCATE('guide', path) > 0 OR LOCATE('how-to', path) > 0 OR path = 'ideas'"
#     }, 
#     "athenaDb": "default",
#     "region": "us",
#     "projectId": 44896,
#     "startDate": start.strftime("%Y-%m-%d")
#     }
#     lambda_handler(event,'')

#     # pause X seconds for station identification, so as to not overload the DB with queries.
#     print("pause 30 seconds for state machine execution....")

#     time.sleep(30)
#     print("resuming while loop execution....")

#     # increment to the next day
#     start = start + timedelta(days=1)
#     # start = start + relativedelta(weeks=2)
