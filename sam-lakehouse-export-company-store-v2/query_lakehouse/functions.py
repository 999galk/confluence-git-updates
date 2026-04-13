import pandas as pd
from functions import *
from queries import *
import clickhouse_connect
import pandas as pd
import certifi
from clickhouse_connect.driver.exceptions import OperationalError
import boto3
from io import StringIO
import time
import re

def connect_CH(ssm, environment, region):
    print('inside connect_CH')
    lakehouse_host = ssm.get_parameter(Name="/lakehouse/{}/{}/host".format(environment, region,))['Parameter']['Value']
    db_name = ssm.get_parameter(Name="/lakehouse/{}/{}/db".format(environment, region,))['Parameter']['Value']
    port = ssm.get_parameter(Name="/lakehouse/{}/{}/port".format(environment, region,))['Parameter']['Value']
    username = ssm.get_parameter(Name="/lakehouse/{}/{}/user".format(environment, region,))['Parameter']['Value']
    password = ssm.get_parameter(Name="/lakehouse/{}/{}/password".format(environment, region,), WithDecryption=True)['Parameter']['Value']
    print('after getting params')

    try:
        connectionStr = clickhouse_connect.get_client(
            host=lakehouse_host,
            username=username,
            password=password,
            port=port,
            secure=True,
            database=db_name,
            verify=certifi.where()  # Use certifi's CA bundle
        )
        print('connectionStr response:',connectionStr)
    except OperationalError as e:
        print(f"OperationalError: {e}")

    return connectionStr

def connect_Aurora(db_name, ssm, region):
    region='eu'
    csmerch_host = ssm.get_parameter(Name="/csmerch/{}/host".format(region))['Parameter']['Value']
    csmerch_db_name = db_name
    csmerch_port = ssm.get_parameter(Name="/csmerch/{}/port".format(region))['Parameter']['Value']
    csmerch_username = ssm.get_parameter(Name="/csmerch/{}/user".format(region))['Parameter']['Value']
    csmerch_password = ssm.get_parameter(Name="/csmerch/{}/password".format(region), WithDecryption=True)['Parameter']['Value']

    #Query Aurora Serverless MySQL DB Connection 
    csmerch_connection = "{dbtype}://{user}:{password}@{host}:{port}/{db}".format(dbtype="mysql+pymysql", user=csmerch_username, password=csmerch_password, host=csmerch_host, port=csmerch_port, db=csmerch_db_name)
    return csmerch_connection
  
# Get a query results from lakehouse into pandas dataframe
def get_query_results_lakehouse(engineCH, QUERY, project_id, start_date, end_date):
    # Format the query with provided parameters
    queryFormatted = QUERY.format(project_id=project_id,
                                                start_date=start_date,
                                                end_date=end_date,
                                                )
    print(queryFormatted)
    result_db = engineCH.query(queryFormatted)
    print('result_db:',result_db)
    return pd.DataFrame(result_db.result_rows, columns=result_db.column_names)

def load_to_athena(ssm, region, db_name, table, results):
    regionName = 'eu-west-1'
    if region == 'us':
        regionName = 'us-east-1'
    # Initialize S3 and Athena clients
    s3 = boto3.client('s3', region_name=regionName)
    athena = boto3.client('athena', region_name=regionName)

    # S3 bucket and path
    bucket_name = "nv-ss-the-company-store"
    s3_prefix = f"athena_input/{table}/"
    s3_file_key = f"{s3_prefix}data_{int(time.time())}.csv"

    s3_history_prefix = f"athena_history/{table}/"
    s3_history_file_key = f"{s3_history_prefix}data_{int(time.time())}.csv"

    # Convert DataFrame to CSV and upload to S3
    csv_buffer = StringIO()
    
    print('Converting results to CSV...')

    if table == "tcs_views":
        results.to_csv(csv_buffer, index=False, sep=';')
    else:
        results.to_csv(csv_buffer, index=False)

    # Upload to S3
    print('Uploading CSV to S3...')
    s3.put_object(Bucket=bucket_name, Key=s3_history_file_key, Body=csv_buffer.getvalue())
    s3.put_object(Bucket=bucket_name, Key=s3_file_key, Body=csv_buffer.getvalue())
    print(f"Data uploaded to s3://{bucket_name}/{s3_file_key}")
    print(f"History Data uploaded to s3://{bucket_name}/{s3_history_file_key}")

    # Athena table creation query
    s3_data_location = f"s3://{bucket_name}/{s3_prefix}"

    # Define schema for Athena with ARRAY columns
    if table == "tcs_views":
        schema = """
            sign INT,
            session_id STRING,
            session_number_of_transactions INT,
            session_date DATE,
            view_number INT,
            session_transactions_revenue_cents ARRAY<STRING>,
            session_transactions_currency ARRAY<STRING>,
            path STRING,
            project_id INT,
            is_excludable INT,
            is_first INT,
            is_last INT,
            prefix STRING,
            custom_vars_view_position ARRAY<STRING>,
            custom_vars_view_value ARRAY<STRING>
        """
        query = f"""
            CREATE EXTERNAL TABLE IF NOT EXISTS {db_name}.{table} (
                {schema}
            )
            ROW FORMAT DELIMITED
            FIELDS TERMINATED BY ';'
            STORED AS TEXTFILE
            LOCATION '{s3_data_location}'
            TBLPROPERTIES ('skip.header.line.count'='1');
        """
    elif table == "currencies_rates_dict":
        schema = """
            date DATE,
            currency_from INT,
            currency_to INT,
            rate DOUBLE
        """
        query = f"""
            CREATE EXTERNAL TABLE IF NOT EXISTS {db_name}.{table} (
                {schema}
            ) 
            ROW FORMAT DELIMITED
            FIELDS TERMINATED BY ','
            STORED AS TEXTFILE
            LOCATION '{s3_data_location}'
            TBLPROPERTIES ('skip.header.line.count'='1')
        """
    else:
        raise ValueError(f"Unknown table name: {table}")

    print('query into athena:', query)

    # Start Athena query execution
    response = athena.start_query_execution(
        QueryString=query,
        QueryExecutionContext={'Database': db_name},
        ResultConfiguration={'OutputLocation': f"s3://{bucket_name}/athena_output/"}
    )
    query_execution_id = response['QueryExecutionId']
    print(f"Started Athena query with execution ID: {query_execution_id}")

    # Wait for Athena query to complete
    while True:
        response = athena.get_query_execution(QueryExecutionId=query_execution_id)
        status = response['QueryExecution']['Status']['State']
        if status in ['SUCCEEDED', 'FAILED', 'CANCELLED']:
            break
        print(f"Query still running, current status: {status}")
        time.sleep(5)

    # Check final status
    if status == 'SUCCEEDED':
        print(f"Data successfully loaded into Athena table {table}")
    else:
        raise Exception(f"Athena query failed with status: {status}")