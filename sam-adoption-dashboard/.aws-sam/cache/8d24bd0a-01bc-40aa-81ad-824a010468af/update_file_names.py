import boto3
from datetime import datetime
import re
import csv
from io import StringIO

filenames = ["DataExportUnified/athena_results/f7a0fca2-24e7-4285-a853-8c9f107f25bf.csv",
"DataExportUnified/athena_results/d973abf4-346b-4918-8481-db214b8f69e9.csv",
"DataExportUnified/athena_results/a9f4f976-3173-4784-9d85-d57f8975c9d5.csv",
"DataExportUnified/athena_results/74d14a89-d089-4434-b743-5695bc49073f.csv",
"DataExportUnified/athena_results/2d9a1901-fde5-4726-8af7-86a0ddcac5a6.csv",
"DataExportUnified/athena_results/bc9ed527-de8a-481a-bc73-d8e0237f281c.csv",
"DataExportUnified/athena_results/8ae8ea6e-1406-4225-bb27-1f72b4307a3e.csv",
"DataExportUnified/athena_results/857a4a37-b52e-44e4-9430-eb6fd590dbd0.csv",
"DataExportUnified/athena_results/06aaa0ab-cb7f-4d05-9040-29ef38ccfc9f.csv",
"DataExportUnified/athena_results/01a5a5af-5c6c-4258-b7b1-22d11801b841.csv",
"DataExportUnified/athena_results/95592f7a-1afc-4d7f-aded-b2744e55c1c1.csv",
"DataExportUnified/athena_results/d4d3e1b0-44c6-4aa9-bc3d-4d494270a862.csv",
"DataExportUnified/athena_results/df3e7927-a2a7-4de0-8284-944a6fbae8e0.csv",
"DataExportUnified/athena_results/d53d88f9-e288-4102-a962-bb969e6a526d.csv",
"DataExportUnified/athena_results/c851c942-d1b3-43bd-b9d9-101800376a0d.csv",
"DataExportUnified/athena_results/de0c1e96-e179-4b9a-8673-d48313c506db.csv",
"DataExportUnified/athena_results/c18cb065-9590-45cd-a0f9-440fb13d3374.csv",
"DataExportUnified/athena_results/498473f2-888d-4ccc-88d7-1c913404ebf8.csv",
"DataExportUnified/athena_results/973b5d30-d3f9-4fc5-a350-38f028dc2cbc.csv",
"DataExportUnified/athena_results/34c4c64e-92a0-4af7-948a-0a1b7210a77f.csv",
"DataExportUnified/athena_results/5dae8533-eade-49bb-a316-904e4fa55fb2.csv",
"DataExportUnified/athena_results/b282d820-956a-4d43-bd8f-ef6bc33dd6ef.csv",
"DataExportUnified/athena_results/4ee78d35-3e5b-4a6d-bb49-fbb8f0849b68.csv",
"DataExportUnified/athena_results/41c649f7-e312-4a46-b11c-0bb57f585a9f.csv",
"DataExportUnified/athena_results/6a5e4623-79e0-4386-b61b-60e694f75c01.csv",
"DataExportUnified/athena_results/a85696ee-2821-4ab8-b3a4-05c210b65ff9.csv",
"DataExportUnified/athena_results/78c24758-bb8e-49dc-8aee-4915c6845ee8.csv",
"DataExportUnified/athena_results/7872e02d-1b97-44c0-8f24-b520b642ff0c.csv",
"DataExportUnified/athena_results/18d7756a-a7de-485a-af74-faf653343c50.csv",
"DataExportUnified/athena_results/9b4fab98-88a6-4e9f-9e83-f34bd006cc94.csv",
"DataExportUnified/athena_results/4d1bf66f-e414-4090-942d-19bd1f5c6b20.csv",
"DataExportUnified/athena_results/ec328122-5c0d-4942-a05d-11947ee7cbf8.csv",
"DataExportUnified/athena_results/2d392200-ef24-485c-a303-466c090e9678.csv",
"DataExportUnified/athena_results/0e91f8e4-a50d-4416-8407-a3ec8985cf03.csv",
"DataExportUnified/athena_results/c727f554-7995-433d-8d6b-0db935dd3a6a.csv",
"DataExportUnified/athena_results/d3a8cf6a-be6e-45e5-8ec6-965919112826.csv",
"DataExportUnified/athena_results/13eaca86-e370-4b72-bdfb-caf4e26c3eeb.csv",
"DataExportUnified/athena_results/2c7aff42-f975-4757-9d10-91e55dee978d.csv",
"DataExportUnified/athena_results/5e7d0513-906c-43a7-8fc3-912a09bce40c.csv",
"DataExportUnified/athena_results/7bc75191-1bc6-4c61-82d5-53dff7639c8c.csv",
"DataExportUnified/athena_results/3b86aab5-240d-4eae-89fa-8ec2715b4dc8.csv",
"DataExportUnified/athena_results/89e7703e-31d8-4cfa-a9f3-bd032183be17.csv",
"DataExportUnified/athena_results/fc4f2532-2fcf-404b-9082-b1d323a15585.csv",
"DataExportUnified/athena_results/c4024782-fdf4-4d6a-889a-e336e23083ec.csv",
"DataExportUnified/athena_results/09be6d57-ea04-4031-bcda-e5d12164ca1b.csv",
"DataExportUnified/athena_results/4f865003-a809-4688-9fce-a26322ca473b.csv"]

dates = ["20231020000000",
"20231019000000",
"20231018000000",
"20231017000000",
"20231016000000",
"20231015000000",
"20231014000000",
"20231013000000",
"20231012000000",
"20231010000000",
"20231009000000",
"20231008000000",
"20231007000000",
"20231006000000",
"20231005000000",
"20231004000000",
"20231003000000",
"20231002000000",
"20231001000000",
"20230930000000",
"20230929000000",
"20230928000000",
"20230927000000",
"20230926000000",
"20230925000000",
"20230924000000",
"20230923000000",
"20230922000000",
"20230921000000",
"20230920000000",
"20230918000000",
"20230917000000",
"20230916000000",
"20230915000000",
"20230914000000",
"20230913000000",
"20230912000000",
"20230911000000",
"20230910000000",
"20230909000000",
"20230908000000",
"20230907000000",
"20230906000000",
"20230905000000",
"20230904000000",
"20230901000000"]

for i, file in enumerate(filenames):
    print('in for')
    # ##Script to rename:
    timestamp = dates[i]
    s3 = boto3.client('s3')

    # Specify the bucket name and object keys
    bucket_name = 'nv-ss-dataextract-discover'
    old_object_key = file
    new_object_key = f"DataExportUnified/athena_results/data-export-{timestamp}.csv"

    # Copy the object to rename it
    print(f'going to convert {old_object_key} to {new_object_key}')
    copy_source = {
        'Bucket': bucket_name,
        'Key': old_object_key
    }
    s3.copy_object(CopySource=copy_source, Bucket=bucket_name, Key=new_object_key)

    # Delete the old object (optional)
    s3.delete_object(Bucket=bucket_name, Key=old_object_key)

##script to list:
# print('started')
# # Initialize the S3 client
# s3 = boto3.client('s3')
# regionName = 'us-east-1'
            
# athena = boto3.client('athena', region_name=regionName)

# # Specify the bucket name and folder path
# bucket_name = 'nv-ss-dataextract-discover'
# folder_path = 'DataExportUnified/athena_results/' # Include the trailing slash to specify a folder

# # List objects in the specific folder
# response = s3.list_objects_v2(Bucket=bucket_name, Prefix=folder_path)

# # Check if the response contains objects
# if 'Contents' in response:
#     # Loop through the objects in the folder
#     for obj in response['Contents']:
#         print('in for')
#         # key "DataExportUnified/athena_results/01a5a5af-5c6c-4258-b7b1-22d11801b841.csv"
#         object_key = obj['Key']
#         print(object_key)

# else:
#     print(f'No objects found in folder "{folder_path}" of bucket "{bucket_name}"')
