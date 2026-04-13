import json
import boto3
import sys
from datetime import datetime, timedelta

def lambda_handler(event, context):
    
    # print('Event variables in execute step function:', event)
    
    cronJson = event if( event.get('dateDict') != None) else ""

    #1 Parse Inpt
    environment = event['environment']
    region = event['region']
    regionName = "eu-west-1"
    if (region=="us") :
        regionName = 'us-east-1'
    
    #CRON input key in empty, read from S3 file.
    if cronJson == "":
        #Define S3 client.
        s3 = boto3.client('s3', region_name=regionName)

        #Read file from S3.
        obj = s3.get_object(Bucket=event['S3BucketName'], Key=event['S3FileKey'])
        event = json.loads(obj['Body'].read())

    # Get the current date and time
    now = datetime.now()

    # Adjust the year based on the month
    currentYear = now.year - 1 if now.month == 1 else now.year
    lastYear = currentYear - 1
    
    fiscal_dates = event[f"fiscal_dates_{currentYear}"] 
    print('fiscal_dates:', fiscal_dates)
    
    fiscal_dates_last_year = event[f"fiscal_dates_{lastYear}"] 
    print('fiscal_dates_last_year:', fiscal_dates_last_year)
    
    # Get the current week's year and week number 
    
    # Define the fiscal year start date
    fiscal_year_start = datetime.strptime(f"{currentYear}-{fiscal_dates['first_day_of_year']}", '%Y-%m-%d').date()
    
    # Get the current date
    current_date = datetime.now().date()
    
    # Get the current date based on last year fiscal calendar
    current_date_last_year = get_last_year_date_based_on_fiscal_calendar(current_date, fiscal_dates, fiscal_dates_last_year)
    print("current_date_last_year:",current_date_last_year)
    print("type current_date_last_year:",type(current_date_last_year))
    
    # Calculate the number of days between the fiscal year start and today
    days_difference = (current_date - fiscal_year_start).days
    
    # Calculate the week number, adding 1 because the fiscal year starts on week 1
    current_week_number = (days_difference // 7) + 1

    dateDict = event.get('dateDict') 
    dateDictLastYear = event.get('dateDictLastYear')
    backfill = event.get('backfill')
    runType = event.get('runType')
    timeFrames = event.get('timeFrames')

    if not backfill:
        print('not backfill')
        # Create dates dict
        event["dateDict"] = createDatesDict(dateDict, fiscal_dates, timeFrames,currentYear,current_date)
        event["dateDictLastYear"] = createDatesDict(dateDictLastYear, fiscal_dates_last_year, timeFrames,currentYear-1,current_date_last_year)
    # print('event["dateDict"]:', event["dateDict"])

    if runType == "daily" and not event.get('startDate'):
        # Run on yesterday
        yesterday = datetime.now() - timedelta(days=1)
        event["startDate"] = yesterday.strftime('%Y-%m-%d')
        event["endDate"] = yesterday.strftime('%Y-%m-%d')
    
    
    #Get the appropiate value for the state machhine from Parameter store.
    TcsARN = 'arn:aws:states:{regionName}:162030959062:stateMachine:tcs-dashboard-sm-v2-{region}-{environment}'.format(regionName=regionName,region=region,environment=environment)
    print('TcsARN:', TcsARN)
    input = { "status": 'started', "Input": event}

    print('input:', input)

    client = boto3.client('stepfunctions')
    
    try:

        response = client.start_execution(
            stateMachineArn=TcsARN,
            input=json.dumps(input)
        )

        print('step function exec response:', response)

        return {
            "statusCode": 200,
            "headers": {"content-type": "application/json"},
            "body":  '{"message sent": "true"}'
        }
        
    except:
        print("Unexpected error:", sys.exc_info()[0])

        return {
            "statusCode": 500,
            "headers": {"content-type": "application/json"},
            "body":  '{"message sent": "false"}'
        }

def adjust_to_previous_year(date, year):
    """
    Adjusts date to the given year. If the date is February 29 and the target year is not a leap year,
    it adjusts to February 28.
    """
    try:
        return date.replace(year=year)
    except ValueError:
        # Handle February 29 case for non-leap year by adjusting to February 28
        if date.month == 2 and date.day == 29:
            return date.replace(year=year, day=28)
        else:
            raise  # Re-raise if it's another type of ValueError

def get_current_month_info_based_on_fiscal_calendar(current_date, fiscal_dates):
    print('Inside get_current_month_info_based_on_fiscal_calendar:', current_date, fiscal_dates)
    
    # Find the current month in the fiscal calendar
    for month_info in fiscal_dates["months"]:
        start_date = datetime.strptime(month_info["start_date"], "%Y-%m-%d")
        end_date = datetime.strptime(month_info["end_date"], "%Y-%m-%d")
        if start_date.date() <= current_date <= end_date.date():
            return month_info
    else:
        raise ValueError("The current date does not fall within the fiscal calendar months.")


def get_last_year_date_based_on_fiscal_calendar(current_date, fiscal_dates, fiscal_dates_last_year):
    """
    Calculate last year's corresponding date based on the fiscal calendar.
    """
    current_month_info = get_current_month_info_based_on_fiscal_calendar(current_date, fiscal_dates)
    print('current_month_info:',current_month_info)
    current_month = current_month_info["month"]
    current_month_fiscal_start = datetime.strptime(current_month_info["start_date"], "%Y-%m-%d").date()
    print('current_month_fiscal_start:',current_month_fiscal_start)
    days_inside_fiscal_month = (current_date - current_month_fiscal_start).days
    print("days_inside_fiscal_month:",days_inside_fiscal_month)

    # Find the corresponding month in the last year's fiscal calendar
    for last_year_month_info in fiscal_dates_last_year["months"]:
        if last_year_month_info["month"] == current_month:
            start_date_of_last_year_month = datetime.strptime(last_year_month_info["start_date"], "%Y-%m-%d").date()
            current_date_last_year = start_date_of_last_year_month + timedelta(days=days_inside_fiscal_month)
            print('current_date_last_year:',current_date_last_year)
            break
    else:
        raise ValueError(f"Month '{current_month}' not found in the last year's fiscal calendar.")
        # raise ValueError(f"Month Feb not found in the last year's fiscal calendar.")

    return current_date_last_year

def createDatesDict(dateDict, fiscal_dates,timeFrames, year,today):
    # print('fiscal_dates,timeFrames, year:', fiscal_dates,timeFrames, year)

    # Unpack fiscal year dates from the event
    first_day_of_year = fiscal_dates.get('first_day_of_year')
    first_day_of_q2 = fiscal_dates.get('first_day_of_q2')
    first_day_of_q3 = fiscal_dates.get('first_day_of_q3')
    first_day_of_q4 = fiscal_dates.get('first_day_of_q4')

    # today = datetime.now()
    # year = datetime.strptime(first_day_of_year, "%Y-%m-%d").year

    # Convert fiscal dates to datetime objects for the current year
    first_day_of_year = adjust_to_previous_year(datetime.strptime(f"{year}-{first_day_of_year}", '%Y-%m-%d'), year).date()
    first_day_of_q2 = adjust_to_previous_year(datetime.strptime(f"{year}-{first_day_of_q2}", '%Y-%m-%d'), year).date()
    first_day_of_q3 = adjust_to_previous_year(datetime.strptime(f"{year}-{first_day_of_q3}", '%Y-%m-%d'), year).date()
    first_day_of_q4 = adjust_to_previous_year(datetime.strptime(f"{year}-{first_day_of_q4}", '%Y-%m-%d'), year).date()
    
    # Last Week (Monday-Sunday)
    most_recent_monday = today - timedelta(days=today.weekday())  # Most recent Monday
    last_week_start = most_recent_monday - timedelta(days=7)
    last_week_end = most_recent_monday - timedelta(days=1)

    dateDict["LW"].append(last_week_start.strftime('%Y-%m-%d'))
    dateDict["LW"].append(last_week_end.strftime('%Y-%m-%d'))
    

    # Month to Date (MTD)
    
    first_day_of_month = get_current_month_info_based_on_fiscal_calendar(today, fiscal_dates)["start_date"]
    dateDict["MTD"].append(first_day_of_month)
    dateDict["MTD"].append(today.strftime('%Y-%m-%d'))


    # Quarter to Date (QTD)
    if first_day_of_year <= today < first_day_of_q2:
        quarter_start = first_day_of_year
    elif first_day_of_q2 <= today < first_day_of_q3:
        quarter_start = first_day_of_q2
    elif first_day_of_q3 <= today < first_day_of_q4:
        quarter_start = first_day_of_q3
    else:
        quarter_start = first_day_of_q4
    
    dateDict["QTD"].append(quarter_start.strftime('%Y-%m-%d'))
    dateDict["QTD"].append(today.strftime('%Y-%m-%d'))

    # Half to Date (HTD)
    if first_day_of_year <= today < first_day_of_q3:
        half_year_start = first_day_of_year
    else:
        half_year_start = first_day_of_q3
    
    dateDict["HTD"].append(half_year_start.strftime('%Y-%m-%d'))
    dateDict["HTD"].append(today.strftime('%Y-%m-%d'))

    # Year to Date (YTD)
    if "YTD" in timeFrames:
        dateDict["YTD"].append(first_day_of_year.strftime('%Y-%m-%d'))
        dateDict["YTD"].append(today.strftime('%Y-%m-%d'))

    return dateDict

# event={
#   "environment": "prod",
#   "region": "us",
#   "projectId": 44896,
#   "runType": "daily",
#   "queryLakehouseData": True,
#   "queryAuroraData": False,
#   "refreshSPICEData": False,
#   "auroraDb": "csexplore_merch_auchan_pg_fabric_ean",
#   "auroraTable": "page_kpis_by_url",
#   "athenaDb": "default",
#   "backfill": False,
#   "fiscal_dates_2023": {
#     "first_day_of_year": "01-30",
#     "first_day_of_q2": "05-01",
#     "first_day_of_q3": "07-31",
#     "first_day_of_q4": "10-30",
#     "months": [
#       {
#         "month": "February",
#         "start_date": "2023-01-30",
#         "end_date": "2023-02-26"
#       },
#       {
#         "month": "March",
#         "start_date": "2023-02-27",
#         "end_date": "2023-03-26"
#       },
#       {
#         "month": "April",
#         "start_date": "2023-03-27",
#         "end_date": "2023-04-30"
#       },
#       {
#         "month": "May",
#         "start_date": "2023-05-01",
#         "end_date": "2023-05-28"
#       },
#       {
#         "month": "June",
#         "start_date": "2023-05-29",
#         "end_date": "2023-06-25"
#       },
#       {
#         "month": "July",
#         "start_date": "2023-06-26",
#         "end_date": "2023-07-30"
#       },
#       {
#         "month": "August",
#         "start_date": "2023-07-31",
#         "end_date": "2023-08-27"
#       },
#       {
#         "month": "September",
#         "start_date": "2023-08-28",
#         "end_date": "2023-09-24"
#       },
#       {
#         "month": "October",
#         "start_date": "2023-09-25",
#         "end_date": "2023-10-29"
#       },
#       {
#         "month": "November",
#         "start_date": "2023-10-25",
#         "end_date": "2023-11-26"
#       },
#       {
#         "month": "December",
#         "start_date": "2023-11-27",
#         "end_date": "2023-12-24"
#       },
#       {
#         "month": "January",
#         "start_date": "2023-12-25",
#         "end_date": "2024-01-28"
#       }
#     ]
#   },
#   "fiscal_dates_2024": {
#     "first_day_of_year": "01-29",
#     "first_day_of_q2": "04-29",
#     "first_day_of_q3": "07-29",
#     "first_day_of_q4": "10-28",
#     "months": [
#       {
#         "month": "February",
#         "start_date": "2024-01-29",
#         "end_date": "2024-02-25"
#       },
#       {
#         "month": "March",
#         "start_date": "2024-02-26",
#         "end_date": "2024-03-24"
#       },
#       {
#         "month": "April",
#         "start_date": "2024-03-25",
#         "end_date": "2024-04-28"
#       },
#       {
#         "month": "May",
#         "start_date": "2024-04-29",
#         "end_date": "2024-05-26"
#       },
#       {
#         "month": "June",
#         "start_date": "2024-05-27",
#         "end_date": "2024-06-23"
#       },
#       {
#         "month": "July",
#         "start_date": "2024-06-24",
#         "end_date": "2024-07-28"
#       },
#       {
#         "month": "August",
#         "start_date": "2024-07-29",
#         "end_date": "2024-08-25"
#       },
#       {
#         "month": "September",
#         "start_date": "2024-08-26",
#         "end_date": "2024-09-22"
#       },
#       {
#         "month": "October",
#         "start_date": "2024-09-23",
#         "end_date": "2024-10-27"
#       },
#       {
#         "month": "November",
#         "start_date": "2024-10-28",
#         "end_date": "2024-11-24"
#       },
#       {
#         "month": "December",
#         "start_date": "2024-11-25",
#         "end_date": "2024-12-22"
#       },
#       {
#         "month": "January",
#         "start_date": "2024-12-23",
#         "end_date": "2025-02-02"
#       }
#     ]
#   },
#   "fiscal_dates_2025": {
#     "first_day_of_year": "02-03",
#     "first_day_of_q2": "05-05",
#     "first_day_of_q3": "08-04",
#     "first_day_of_q4": "11-03",
#     "months": [
#       {
#         "month": "February",
#         "start_date": "2025-02-03",
#         "end_date": "2025-03-02"
#       },
#       {
#         "month": "March",
#         "start_date": "2025-03-03",
#         "end_date": "2025-03-30"
#       },
#       {
#         "month": "April",
#         "start_date": "2025-03-31",
#         "end_date": "2025-04-04"
#       },
#       {
#         "month": "May",
#         "start_date": "2025-04-05",
#         "end_date": "2025-06-01"
#       },
#       {
#         "month": "June",
#         "start_date": "2025-06-02",
#         "end_date": "2025-06-29"
#       },
#       {
#         "month": "July",
#         "start_date": "2025-06-30",
#         "end_date": "2025-08-03"
#       },
#       {
#         "month": "August",
#         "start_date": "2025-08-04",
#         "end_date": "2025-08-31"
#       },
#       {
#         "month": "September",
#         "start_date": "2025-09-01",
#         "end_date": "2025-09-28"
#       },
#       {
#         "month": "October",
#         "start_date": "2025-09-29",
#         "end_date": "2025-11-02"
#       },
#       {
#         "month": "November",
#         "start_date": "2025-11-03",
#         "end_date": "2025-11-30"
#       },
#       {
#         "month": "December",
#         "start_date": "2025-12-01",
#         "end_date": "2025-12-28"
#       },
#       {
#         "month": "January",
#         "start_date": "2025-12-29",
#         "end_date": "2026-02-01"
#       }
#     ]
#   },
#   "dateDict": {
#     "LW": [],
#     "MTD": [],
#     "QTD": [],
#     "HTD": [],
#     "YTD": []
#   },
#   "dateDictLastYear": {
#     "LW": [],
#     "MTD": [],
#     "QTD": [],
#     "HTD": [],
#     "YTD": []
#   },
#   "pages": [
#     "TOTAL",
#     "HOMEPAGE",
#     "ALL_PLPS_COMBINED",
#     "HIGH_LEVEL_PLPS",
#     "TOP_11_MOST_VISITED_PLPS",
#     "TOP_11_PIPS",
#     "CART",
#     "ALL_CONTENT_LANDING_PAGES",
#     "ALL_PIPS_COMBINED"
#   ],
#   "timeFrames": [
#     "LW",
#     "MTD",
#     "QTD",
#     "HTD",
#     "YTD"
#   ],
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
#   "spiceDatasets": [
#     {
#       "name": "page_kpis_by_url_ALL_CONTENT_LANDING_PAGES",
#       "dataSetId": "6f3d3e65-2432-48e8-a382-45c3d2ab9afa",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_ALL_PIPS_COMBINED",
#       "dataSetId": "0321d156-b6ec-4e96-8926-07c7ae9b3071",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_ALL_PLPS_COMBINED",
#       "dataSetId": "4b2b56c8-f6d5-4c24-bbae-b937fc163bd1",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_TOTAL",
#       "dataSetId": "263f2283-bbe8-45ff-84a3-62a6266be5b2",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_TOP_11_PIPS",
#       "dataSetId": "1fecdcbb-0cd8-4190-bd42-3ab9ce67f5a1",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_TOP_11_MOST_VISITED_PLPS",
#       "dataSetId": "2a387449-d3d5-4cbf-881c-42ef7cd4de91",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_HIGH_LEVEL_PLPS",
#       "dataSetId": "cc8489fa-c5e9-4229-be94-b8a48f4c07da",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_HOMEPAGE",
#       "dataSetId": "6e458411-2415-405b-80c0-082ead0c30b7",
#       "ingestionType": "FULL_REFRESH"
#     },
#     {
#       "name": "page_kpis_by_url_CART",
#       "dataSetId": "4db4d05f-45b6-45bf-960d-26bf08a54117",
#       "ingestionType": "FULL_REFRESH"
#     }
#   ]
# }
# lambda_handler(event,'')