# from botocore.vendored import requests
import pandas as pd
from functions import *
import clickhouse_connect
import sqlalchemy as db
import certifi
from clickhouse_connect.driver.exceptions import OperationalError
import requests
import os

# Connect to lakehouse securely
def connect_CH(ssm, environment, region):
    lakehouse_host = ssm.get_parameter(Name=f"/lakehouse/{environment}/{region}/host")["Parameter"]["Value"]
    db_name = ssm.get_parameter(Name=f"/lakehouse/{environment}/{region}/db")["Parameter"]["Value"]
    port = int(ssm.get_parameter(Name=f"/lakehouse/{environment}/{region}/port")["Parameter"]["Value"])
    username = ssm.get_parameter(Name=f"/lakehouse/{environment}/{region}/user")["Parameter"]["Value"]
    password = ssm.get_parameter(
        Name=f"/lakehouse/{environment}/{region}/password",
        WithDecryption=True,
    )["Parameter"]["Value"]

    print("[env] HTTPS_PROXY:", os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    print("[env] NO_PROXY:", os.environ.get("NO_PROXY") or os.environ.get("no_proxy"))
    print("[ch] target:", lakehouse_host, port, db_name)

    try:
        return clickhouse_connect.get_client(
            host=lakehouse_host,
            username=username,
            password=password,
            port=port,
            secure=True,
            database=db_name,
            verify=certifi.where(),
            connect_timeout=10,
            send_receive_timeout=120,
        )
    except OperationalError as e:
        print(f"OperationalError connecting to ClickHouse: {e}")
        raise      

# Get a query results based on params
def get_query_results(engineCH, QUERY, project_id,start_date, end_date):
    formatQuery = QUERY.format(project_id=project_id,
                                                   start_date=start_date,
                                                   end_date=end_date,
                                                   )
    print('formatQuery:',formatQuery)
    result_db = engineCH.query(formatQuery)
    results_df = query_result_to_dataframe(result_db)
    return results_df

# Function to convert QueryResult to DataFrame
def query_result_to_dataframe(query_result):
    try:
        # Fetch all rows if possible
        rows = list(query_result.result_rows)
        columns = query_result.column_names
        
        # Create DataFrame
        df = pd.DataFrame(rows, columns=columns)
        return df
    except Exception as e:
        print(f"Error converting QueryResult to DataFrame: {e}")
        return None

# connect to Aurora DB securely
def connect_Aurora(db_name, ssm, region):
    csmerch_host = ssm.get_parameter(Name="/csmerch/{}/host".format(region))['Parameter']['Value']
    csmerch_db_name = db_name
    csmerch_port = ssm.get_parameter(Name="/csmerch/{}/port".format(region))['Parameter']['Value']
    csmerch_username = ssm.get_parameter(Name="/csmerch/{}/user".format(region))['Parameter']['Value']
    csmerch_password = ssm.get_parameter(Name="/csmerch/{}/password".format(region), WithDecryption=True)['Parameter']['Value']

    #Query Aurora Serverless MySQL DB Connection 
    csmerch_connection = "{dbtype}://{user}:{password}@{host}:{port}/{db}".format(dbtype="mysql+pymysql", user=csmerch_username, password=csmerch_password, host=csmerch_host, port=csmerch_port, db=csmerch_db_name)
    return csmerch_connection

def writeAurora(ssm,db_name,region,table, results):
    print(f'Going to write to Aurora table {table}')
    engineAurora = connect_Aurora(db_name=db_name,ssm=ssm, region=region)
    engine = db.create_engine(engineAurora)
    
    with engine.connect() as conn:
        result = results.to_sql(con=conn,if_exists='append', index=False, name=table)
        return {table: "{0} - records inserted in to db ".format(table)}
