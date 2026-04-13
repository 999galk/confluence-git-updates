import boto3
import uuid

def lambda_handler(event, context):
    spiceDataset = event['spiceDataset']
    awsAccountId = context.invoked_function_arn.split(":")[4]
    
    # create quicksight client
    ## Quicksight dashboards are only under Irland region
    quicksight = boto3.client('quicksight', region_name='eu-west-1')

    # Create new guid for each ingestion we need to execute.
    ingestionId = str(uuid.uuid1())

    results = quicksight.create_ingestion(DataSetId=spiceDataset['dataSetId'], IngestionId=ingestionId, AwsAccountId=awsAccountId, IngestionType=spiceDataset['ingestionType'] )

    return results