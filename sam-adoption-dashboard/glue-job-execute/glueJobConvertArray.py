import sys
import boto3
from awsglue.context import GlueContext
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, expr

# Initialize GlueContext and Spark
sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session

# Parse job parameters
args = getResolvedOptions(sys.argv, ['SOURCE_BUCKET', 'SOURCE_KEY', 'DEST_BUCKET', 'DEST_KEY'])
source_bucket = args['SOURCE_BUCKET']
source_key = args['SOURCE_KEY']
dest_bucket = args['DEST_BUCKET']
dest_key = args['DEST_KEY']

source_path = f"s3://{source_bucket}/{source_key}"
dest_path = f"s3://{dest_bucket}/{dest_key}"

# Function to delete an existing S3 folder (if any)
def delete_s3_folder(bucket, prefix):
    s3 = boto3.resource('s3')
    bucket = s3.Bucket(bucket)
    print(f"Deleting existing files in S3 path: s3://{bucket.name}/{prefix}")
    bucket.objects.filter(Prefix=prefix).delete()

try:
    # Step 1: Read the raw text file from S3
    print(f"Reading raw text file from {source_path}")
    raw_data = spark.read.text(source_path)
    print(f"Total records found in raw_data: {raw_data.count()}")

    # Step 2: Clean the data by removing unwanted characters
    def clean_record(record):
        # Remove first '[' and last ']' characters, then replace '},' with '}'
        record = record.strip()  # Strip any surrounding whitespaces
        record = record[1:] if record.startswith('[') else record  # Remove the first '['
        record = record[:-1] if record.endswith(']') else record  # Remove the last ']'
        record = record.replace('},', '}')  # Replace '},' with '}'
        return record

    cleaned_data = raw_data.rdd.map(lambda row: clean_record(row[0]))  # Clean each record
    print(f"Total records found in cleaned_data: {cleaned_data.count()}")

    # Step 3: Write the cleaned data to the destination path
    # Delete the destination folder if it exists
    dest_bucket = dest_path.split("/")[2]
    dest_key_prefix = "/".join(dest_path.split("/")[3:])
    delete_s3_folder(dest_bucket, dest_key_prefix)

    print(f"Writing cleaned data to {dest_path}")
    cleaned_data.saveAsTextFile(dest_path)  # Write cleaned data to the output path

    print(f"Data successfully written to {dest_path}")

except Exception as e:
    print(f"Error occurred: {e}")
    raise