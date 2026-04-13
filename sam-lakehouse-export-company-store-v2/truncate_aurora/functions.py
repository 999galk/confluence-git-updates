# from functions import *
import sqlalchemy as db
from sqlalchemy import text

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

def truncate_table(engineAurora, db_name, table_name, region):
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