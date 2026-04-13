import boto3
import uuid

def lambda_handler(event, context):
    try:
    
        regionName = 'eu-west-1'
        spiceDataset = event['spiceDataset']
        awsAccountId = context.invoked_function_arn.split(":")[4]
        

        # create quicksight client
        quicksight = boto3.client('quicksight', region_name=regionName)

        # Create new guid for each ingestion we need to execute.
        ingestionId = str(uuid.uuid1())

        results = quicksight.create_ingestion(DataSetId=spiceDataset['dataSetId'], IngestionId=ingestionId, AwsAccountId=awsAccountId, IngestionType=spiceDataset['ingestionType'] )

        return results
    
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        raise e  # Propagate the exception to trigger Step Function 