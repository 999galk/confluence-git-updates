import sys
import boto3
from pyspark.context import SparkContext
from awsglue.context import GlueContext
from awsglue.utils import getResolvedOptions
from pyspark.sql import SparkSession
from pyspark.sql.functions import col

# Initialize Spark/Glue
sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session

# Get job parameters
args = getResolvedOptions(sys.argv, [
    'QueryExecutionId',
    'region',
    'auroraDb',
    'auroraTable'
])

query_execution_id = args['QueryExecutionId']
region = args['region']
db_name = args['auroraDb']
table_name = args['auroraTable']

print("[Glue Job - Spark] Parameters:")
print("QueryExecutionId:", query_execution_id)
print("Region:", region)
print("DB Name:", db_name)
print("Table Name:", table_name)

def connect_Aurora(ssm, db_name, region):
    csmerch_host = ssm.get_parameter(Name=f"/csmerch/{region}/host")['Parameter']['Value']
    csmerch_port = ssm.get_parameter(Name=f"/csmerch/{region}/port")['Parameter']['Value']
    csmerch_username = ssm.get_parameter(Name=f"/csmerch/{region}/user")['Parameter']['Value']
    csmerch_password = ssm.get_parameter(Name=f"/csmerch/{region}/password", WithDecryption=True)['Parameter']['Value']

    conn_str = f"jdbc:mysql://{csmerch_host}:{csmerch_port}/{db_name}?user={csmerch_username}&password={csmerch_password}"
    print("JDBC URL:", conn_str)
    return conn_str

def get_athena_s3_path(region, query_execution_id):
    regionName = 'eu-west-1' if region != 'us' else 'us-east-1'
    athena_client = boto3.client('athena', region_name=regionName)
    execution = athena_client.get_query_execution(QueryExecutionId=query_execution_id)
    s3_output = execution['QueryExecution']['ResultConfiguration']['OutputLocation']
    print(f"[Athena] Query results stored at: {s3_output}")
    return s3_output

try:
    # SSM client for Aurora credentials
    ssm = boto3.client('ssm', region_name='eu-west-1' if region != 'us' else 'us-east-1')

    # Get S3 path to Athena query results
    athena_s3_path = get_athena_s3_path(region, query_execution_id)

    # Spark will handle .csv or .csv.gz automatically
    df = spark.read.option("header", True).option("inferSchema", True).csv(athena_s3_path)
    record_count = df.count()
    print(f"[Spark] Loaded {record_count} records from Athena CSV")

    if record_count > 0:
        jdbc_url = connect_Aurora(ssm, db_name, region)
        df.write \
          .format("jdbc") \
          .option("url", jdbc_url) \
          .option("dbtable", table_name) \
          .option("driver", "com.mysql.jdbc.Driver") \
          .mode("append") \
          .save()
        print(f"[Spark] Successfully wrote {record_count} records to Aurora table: {table_name}")
    else:
        print("[Spark] No records to write to Aurora.")

except Exception as e:
    print(f"[Spark Glue Job] Error: {str(e)}")
    raise