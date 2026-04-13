import boto3
from functions import *
from queries import *

def lambda_handler(event, context):
    try:
        #Parse event parameters
        project_id = event["projectId"] 
        time_frame = event.get("timeFrame")
        date_dict = event["dateDict"]
        date_dict_last_year = event["dateDictLastYear"]
        filtered_dates = date_dict[time_frame] if time_frame in date_dict else []
        print('filtered_dates:', filtered_dates)
        filtered_dates_last_year = date_dict_last_year[time_frame] if time_frame in date_dict_last_year else []
        print('filtered_dates_last_year:', filtered_dates_last_year)
        region = event["region"]
        aurora_db_name = event['auroraDb']
        pageGroup = event["pageGroup"]
        aurora_table_name = event['auroraTable'] + '_' + pageGroup
        newMappingDict = event['newMappingDict']
        ssm = boto3.client('ssm', region_name="us-east-1")
        athena_db = event["athenaDb"]

        print("## DB CONNECTION to CH##")
        
        # QUERY - CategoryPagesKPIsByUrl | TESTED OK
        print(f'Starting query CategoryPagesKPIsByUrl')
        result_db = get_query_results_by_page(time_frame,CategoryPagesKPIsByUrl, [pageGroup], newMappingDict, project_id, filtered_dates,filtered_dates_last_year, athena_db,region)
 
        result_db = result_db.fillna(0)
        if len(result_db.index) > 0:
            print('Page KPIs results:', result_db.head(5))
            writeRes = writeAurora(ssm = ssm,db_name=aurora_db_name,region=region,table=aurora_table_name,results=result_db)
            print('writeRes:', writeRes)
        else:
            print(f'Clickhouse query returned no records.')
        print(f'completed query CategoryPagesKPIsByUrl')
        
        return True
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function 
    
# event = {
#   "auroraTable": "page_kpis_by_url_test",
#   "environment": "prod",
#   "dateDictLastYear": {
#     "LW": [
#       "2024-01-08",
#       "2024-01-14"
#     ],
#     "MTD": [
#       "2023-12-25",
#       "2024-01-15"
#     ],
#     "QTD": [
#       "2023-10-30",
#       "2024-01-15"
#     ],
#     "HTD": [
#       "2023-07-31",
#       "2024-01-15"
#     ],
#     "YTD": [
#       "2023-01-30",
#       "2024-01-15"
#     ]
#   },
#   "newMappingDict": {
#     "TOTAL": "POSITION('/' IN path) > 0",
#     "HOMEPAGE": "(path = '/home' AND strpos(prefix, 'staging') = 0) OR (path = '/' AND strpos(prefix, 'staging') = 0) OR path = '/homepage'",
#     "ALL_PLPS_COMBINED": "strpos(regexp_replace(custom_vars_view_position [ 1 ], '\\[\\]]', ''), '10') > 0 AND strpos(regexp_replace(custom_vars_view_value [ 1 ], '\\[\\]]', ''), 'category') > 0",
#     "HIGH_LEVEL_PLPS": "path IN ('/top-of-bed', '/sheets', '/bedding-essentials', '/bath', '/apparel', '/kids-baby', '/home-decor', '/outdoor-living', '/all-sale')",
#     "TOP_11_MOST_VISITED_PLPS": "path IN ('/quilts-coverlets', '/duvet-covers', '/rifle-paper-co', '/sale-clearance', '/sheet-sets', '/comforters', '/all-towels', '/bath-mats-rugs', '/solid-comforters', '/pillows', '/outdoor-cushions-pillows')",
#     "ALL_PIPS_COMBINED": "((strpos(regexp_replace(custom_vars_view_position [ 1 ], '\\[\\]]', ''),'1') > 0 AND regexp_like(regexp_replace(custom_vars_view_value [ 1 ], '\\[|\\]', ''),'ProductPage|product|pip')) OR (strpos(regexp_replace(custom_vars_view_position [ 1 ], '\\[\\]]', ''),'10') > 0 AND strpos(regexp_replace(custom_vars_view_value [ 1 ], '\\[\\]]', ''),'ProductPage') > 0 )) AND position('staging' IN prefix) = 0",
#     "TOP_11_PIPS": "path IN ('/legends-hotel-supima-wrinkle-free-sheet-set/50851L.html', '/company-cotton-percale-solid-sheet-set/50652L.html', '/lacrosse-rds-certified-down-comforter/C3F3.html', '/lacrosse-loftaire-down-alternative-comforter/C3J5.html', '/company-cotton-voile-lightweight-quilt/C3A3.html', '/company-cotton-turkish-cotton-bath-towel/VK37.html', '/400-thread-count-supima-percale-sheet-set/EC42-A18.html', '/legends-hotel-velvet-flannel-sheet-set/50805L.html', '/best-rds-certified-european-down-soft-pillow/PP33.html', '/comforters/alberta-euro-down-comforter/C2Y1.html', '/hybrid-foam-coil-mattress/11192.html')",
#     "CART": "path = '/cart'",
#     "ALL_CONTENT_LANDING_PAGES": "strpos(path, 'guide') > 0 OR strpos(path, 'how-to') > 0 OR path = 'ideas'"
#   },
#   "dateDict": {
#     "LW": [
#       "2025-01-06",
#       "2025-01-12"
#     ],
#     "MTD": [
#       "2024-12-23",
#       "2025-01-13"
#     ],
#     "QTD": [
#       "2024-10-28",
#       "2025-01-13"
#     ],
#     "HTD": [
#       "2024-07-29",
#       "2025-01-13"
#     ],
#     "YTD": [
#       "2024-01-29",
#       "2025-01-13"
#     ]
#   },
#   "auroraDb": "csexplore_merch_auchan_pg_fabric_ean",
#   "pageGroup": "TOTAL",
#   "region": "us",
#   "projectId": 44896,
#   "timeFrame": "LW",
#   "athenaDb": "default"
# }
# lambda_handler(event, '')