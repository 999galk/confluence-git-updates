import pandas as pd
from functions import *
from queries import *
import sqlalchemy as db
from sqlalchemy import text
import boto3
import time

def connect_Aurora(db_name, ssm, region):
    region='eu'
    csmerch_host = ssm.get_parameter(Name="/csmerch/{}/host".format(region))['Parameter']['Value']
    csmerch_db_name = db_name
    csmerch_port = ssm.get_parameter(Name="/csmerch/{}/port".format(region))['Parameter']['Value']
    csmerch_username = ssm.get_parameter(Name="/csmerch/{}/user".format(region))['Parameter']['Value']
    csmerch_password = ssm.get_parameter(Name="/csmerch/{}/password".format(region), WithDecryption=True)['Parameter']['Value']

    #Query Aurora Serverless MySQL DB Connection 
    csmerch_connection = "{dbtype}://{user}:{password}@{host}:{port}/{db}".format(dbtype="mysql+pymysql", user=csmerch_username, password=csmerch_password, host=csmerch_host, port=csmerch_port, db=csmerch_db_name)
    print('csmerch_connection:',csmerch_connection)
    return csmerch_connection

def adjust_to_previous_year(date):
    """
    Adjusts date to the previous year. If the date is February 29 and the target year is not a leap year,
    it adjusts to February 28.
    """
    try:
        return date.replace(year=date.year - 1)
    except ValueError:
        # Handle February 29 case by adjusting to February 28 in non-leap years
        return date.replace(year=date.year - 1, day=28)

def get_query_results_athena(region, athena_db, query, project_id, start_date, end_date, start_date_last, end_date_last, page_condition=None, time_frame=None, AND_page_filter=None, output_location='s3://nv-ss-the-company-store/athena_results/'):
    """
    Retrieve query results from Athena and return as a pandas DataFrame with appropriate data types,
    handling pagination to fetch all rows.
    """
    # Set the region name
    regionName = 'eu-west-1' if region != 'us' else 'us-east-1'
    athena_client = boto3.client('athena', region_name=regionName)

    print("Running query for ", time_frame, " ,", AND_page_filter)
    print("Start,End date:", start_date, ',', end_date)
    print("Start,End date prev year:", start_date_last, ',', end_date_last)
    
    # Format the query with provided parameters
    queryFormatted = query.format(
        db_name=athena_db,
        project_id=project_id,
        start_date=start_date,
        end_date=end_date,
        start_date_prev_yr=start_date_last,
        end_date_prev_yr=end_date_last,
        page_condition=page_condition or "",
        time_frame=time_frame or "",
        AND_page_filter=AND_page_filter or ""
    )

    # Start the query execution
    response = athena_client.start_query_execution(
        QueryString=queryFormatted,
        QueryExecutionContext={
            'Database': athena_db
        },
        ResultConfiguration={
            'OutputLocation': output_location
        }
    )

    # Get the query execution ID and wait for the query to finish
    query_execution_id = response['QueryExecutionId']
    query_status = None
    while query_status not in ('SUCCEEDED', 'FAILED', 'CANCELLED'):
        query_status = athena_client.get_query_execution(QueryExecutionId=query_execution_id)['QueryExecution']['Status']['State']
        if query_status == 'FAILED':
            raise Exception("Athena query failed")
        elif query_status == 'CANCELLED':
            raise Exception("Athena query was cancelled")
        time.sleep(2)  # Wait before checking the status again

    # Function to fetch all results with pagination
    def fetch_all_results(query_execution_id):
        results = []
        next_token = None
        metadata = None
        while True:
            if next_token:
                result_response = athena_client.get_query_results(
                    QueryExecutionId=query_execution_id,
                    NextToken=next_token
                )
            else:
                result_response = athena_client.get_query_results(QueryExecutionId=query_execution_id)

            if not metadata:  # Retrieve column metadata once
                metadata = result_response['ResultSet']['ResultSetMetadata']['ColumnInfo']

            results.extend(result_response['ResultSet']['Rows'])
            next_token = result_response.get('NextToken', None)
            if not next_token:
                break

        return metadata, results

    # Retrieve all rows and metadata
    column_metadata, result_rows = fetch_all_results(query_execution_id)
    
    # Extract column names from metadata
    columns = [col['Label'] for col in column_metadata]
    
    # Process rows (skipping the header row)
    rows = [
        [field.get('VarCharValue', None) for field in row['Data']]
        for row in result_rows[1:]  # Skip the header row
    ]

    # Convert rows to a DataFrame
    result_df = pd.DataFrame(rows, columns=columns)

    return result_df


def get_query_results_by_time_frames(time_frame,QUERY, athena_db,region,project_id, date_dict,date_dict_last_year, page_condition, AND_page_filter=''):
    
    db_list = []
    
    query_output = get_query_results_athena(
        region=region,
        athena_db=athena_db,
        query=QUERY,
        project_id=project_id,
        start_date=date_dict[0],
        end_date=date_dict[1],
        start_date_last=date_dict_last_year[0],
        end_date_last=date_dict_last_year[1],
        page_condition=page_condition,
        time_frame=time_frame,
        AND_page_filter=AND_page_filter
    )
    # print('query_output:', query_output.head(5))
    # Append query result to the list
    db_list.append(query_output)
    
    # Combine results into a dataframe and print it to gsheet
    result_db = pd.concat(db_list, axis=0)

    # result_db['date'] = result_db['date'].astype(str) # Uncomment if you need to change the date type
    return result_db

# Get query result for the 3 periods for the case when I do have a page filter: 
# I run the query (for the three periods)for each page in the page list
def get_query_results_by_page(time_frame,QUERY, pageGroup,new_mapping_dict,project_id, date_dict,date_dict_last_year,athena_db,region):
    db_list_page_groups = []

    print('new_mapping_dict:', new_mapping_dict)
    print('pageGroup:', pageGroup)

    # Get the page_condition
    page_condition = new_mapping_dict.get(pageGroup[0])

    print('page_condition:', page_condition)
    # if '\\' in page_condition:
    #     page_condition = page_condition.replace('\\\\', '\\')
    
    if page_condition is None:
        raise ValueError(f"No mapping found for pageGroup: {pageGroup}")
    
    db_page = get_query_results_by_time_frames(time_frame,QUERY, athena_db,region,project_id, date_dict,date_dict_last_year, page_condition, AND_page_filter=f'AND {pageGroup}')
    db_page["page"] = f'{pageGroup[0]}'
    db_list_page_groups.append(db_page)
    result_db_page_groups = pd.concat(db_list_page_groups, axis=0)

    return result_db_page_groups

def writeAurora(ssm,db_name,region,table, results):
    print(f'Going to write to Aurora table {table}')
    print('results:', results)
    engineAurora = connect_Aurora(db_name=db_name,ssm=ssm, region=region)
    engine = db.create_engine(engineAurora)
    print('engine:', engine)
    
    with engine.connect() as conn:
        print('inside engine.connect()')
        result = results.to_sql(con=conn,if_exists='append', index=False, name=table)
        return {table: "{0} - records inserted in to db ".format(table)}

def truncate_table(engineAurora, ssm, db_name, table_name, region):
    print(f'Going to truncate Aurora db {db_name} table {table_name}')
    
    # engineAurora = connect_Aurora(db_name=db_name, ssm=ssm, region=region)
    engine = db.create_engine(engineAurora)
    
    # Check if table exists in the database
    check_table_exists_query = f"""
    SELECT COUNT(*)
    FROM information_schema.tables 
    WHERE table_schema = :db_name AND table_name = :table_name
    """
    
    with engine.connect() as conn:
        result = conn.execute(text(check_table_exists_query), {'db_name': db_name, 'table_name': table_name})
        table_exists = result.scalar() > 0

        if table_exists:
            # If the table exists, truncate it
            conn.execute(text(f"TRUNCATE TABLE `{table_name}`"))
            print(f"Table {table_name} truncated successfully.")
        else:
            print(f"Table {table_name} does not exist in database {db_name}.")

    return "All tables truncated successfully"