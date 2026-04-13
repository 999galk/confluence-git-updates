import json
import boto3
from datetime import datetime
from sqlalchemy import create_engine, text
# import sqlalchemy as db
from sqlalchemy.exc import ResourceClosedError
from io import StringIO
import csv
import signal

def handler(signum, frame):
    raise TimeoutError("Query execution time exceeded.")

def lambda_handler(event, context):
# def test(event):
    #Parse event parameters
    projectId = event["projectId"]
    startDate = event["startTime"].split('T')[0]
    endDate = event["endTime"].split('T')[0]
    timestamp = datetime.now()
    region = event["region"]
    regionUnstripted = event["regionUnstripted"]

    regionName = 'eu-west-1'
    if region == 'us':
        regionName = 'us-east-1'
    #Taking params only from 'us-east-1'
    ssm = boto3.client('ssm', region_name=regionName)
    query = event["sqlQuery"]
    environment = event["environment"]
    limit = event["limit"]

    ch_query = query.format(projectId=projectId, startDate="'"+startDate+"'", endDate="'"+endDate+"'", limit=limit)
    print('ch_query:', ch_query)

    lakehouse_host = ssm.get_parameter(Name="/lakehouse/{}/{}/host".format(environment, regionUnstripted,))['Parameter']['Value']
    db_name = ssm.get_parameter(Name="/lakehouse/{}/{}/db".format(environment, regionUnstripted,))['Parameter']['Value']
    port = ssm.get_parameter(Name="/lakehouse/{}/{}/port".format(environment, regionUnstripted,))['Parameter']['Value']
    username = ssm.get_parameter(Name="/lakehouse/{}/{}/user".format(environment, regionUnstripted,))['Parameter']['Value']
    password = ssm.get_parameter(Name="/lakehouse/{}/{}/password".format(environment, regionUnstripted,), WithDecryption=True)['Parameter']['Value']

    # clickhouse connection string
    connectionStr = "{dbtype}://{user}:{password}@{host}:{port}/{db}?protocol=https".format(dbtype="clickhouse", user=username, password=password, host=lakehouse_host, port=port, db=db_name)
    print('connectionStr:', connectionStr)
    # Set up a signal handler for SIGALRM
    signal.signal(signal.SIGALRM, handler)

    # Create an SQLAlchemy engine and connect to your database
    engine = create_engine(connectionStr)
    connection = engine.connect()
    
    try:
        # Set a timeout in seconds (e.g., 60 seconds)
        timeout_period = 60
        # Start a timer for the timeout period
        signal.alarm(timeout_period)

        # Execute the query
        results = connection.execute(text(ch_query))
        
        # Fetch query results
        headers = results.keys()
        data = results.fetchall()
        print('headers:', headers)
        print('results:', data)
        
        if(len(data) == 0):
            return [{"success": False, "message": "Query returned zero rows."}]

        # write results to s3 bucket
        s3 = boto3.client("s3", region_name=regionName)
        s3BucketName = "cs-explore-backend-report-bucket-{region}-{env}".format(
            region=region, env=environment
        )
        s3CSVFileKey = "Reports/Out-Of-Stock-Reports-{environment}/{projectId}/{timestamp}.csv".format(
            projectId=projectId, timestamp=timestamp,environment=environment
        )
        # Convert DataFrame to CSV format in memory (using StringIO)
        csv_buffer = StringIO()
        csv_writer = csv.writer(csv_buffer)
        csv_writer.writerow(headers)  # Writing headers
        csv_writer.writerows(data)  # Writing data rows

        # Upload the CSV file to S3
        putRes = s3.put_object(
            Bucket=s3BucketName,
            Key=s3CSVFileKey,
            Body=csv_buffer.getvalue()
        )

        print('put response:', putRes)

        if (putRes["ResponseMetadata"]["HTTPStatusCode"] == 200):
            return [{"success": True,"s3CSVFileKey": s3CSVFileKey}]
        else:
            return [{"success": False, "message": "Failed to create s3 file"}]
            # raise Exception("Failed to create s3 file")
    
    except TimeoutError as e:
        print("Query timed out:", e)
        # raise Exception("Query timed out:", e)
        return [{"success": False, "message": "Query timed out."}]
    
    except ResourceClosedError:
        print("Query returned zero rows.")
        # raise Exception("Query returned zero rows.")
        return [{"success": False, "message": "Query returned zero rows."}]
    
    except Exception as e:
        print("Exception:", e)
        if isinstance(e.args[0], TimeoutError):
            return [{"success": False, "message": "Query timed out."}]
        else:
            return [{"success": False, "message": "Proccessing Error"}]
        
    
    finally:
        # Cancel the alarm signal
        signal.alarm(0)
        connection.close()

# event = {
#   "environment": "dev",
#   "sqlQuery": "SELECT `session_transactions.transaction_time` as date, CAST(`session_transactions.id` AS CHAR) AS session_transactions_id, user_id from sessions where project_id in ({projectId}) and session_date >= {startDate} and session_date <= {endDate} and notEmpty(`session_transactions.id`) order by date limit {limit} settings distributed_group_by_no_merge = 0",
#   "limit": 10000,
#   "startTime": "2024-01-29T00:00:00.000-04:00",
#   "endTime": "2024-01-29T23:59:59.999-04:00",
#   "region": "eu",
#   "regionUnstripted": "eu-azure",
#   "projectId": "16384"
# }
# test(event)
