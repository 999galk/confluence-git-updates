import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { format } from 'date-fns';
import { NextRequest } from 'next/server';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id } = await context.params;
    console.log('[API][AdminPages] Going to download report for app:', app, ', id:', id);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    const report = await (db as any)[config.model].findFirst({
      where: { reportId: id },
    });

    if (!report) return new Response('Report not found', { status: 404 });

    let s3FileKey: string | undefined;
    let fileType: 'csv' | 'xlsx' | 'pdf' = 'csv';

    if (config.resultModel) {
      const result = await (db as any)[config.resultModel].findFirst({
        where: { reportId: id },
      });
      s3FileKey = result?.s3CSVFileKey;
    } else if (report.payload) {
      const payload = JSON.parse(report.payload);
      s3FileKey = payload?.s3CSVFileKey ?? payload?.s3JSONFileKeys?.[0]?.s3CSVFileKey;
      if (payload?.s3JSONFileKeys?.[0]?.s3XlsxFileKey) fileType = 'xlsx';
    } else {
      s3FileKey = report.fileName;
      fileType = 'pdf';
    }

    if (!s3FileKey) {
      console.error('[API][AdminPages][DOWNLOAD ERROR] s3FileKey not found');
      return new Response('s3FileKey not found', { status: 404 });
    }

    const region = report.region === 'eu' ? 'eu-west-1' : 'us-east-1';
    const bucket = region === 'eu-west-1' ? process.env.AWS_S3_BUCKET_EU : process.env.AWS_S3_BUCKET_US;

    const s3 = new S3Client({ region });
    const getCommand = new GetObjectCommand({ Bucket: bucket, Key: s3FileKey });
    const s3Response = await s3.send(getCommand);
    const fileStream = s3Response.Body as ReadableStream;

    const fileName = `${report.reportName?.replace(/\s+/g, '') || 'report'}-${format(
      new Date(report.startDate ?? new Date()),
      'yy-MM-dd'
    )}-${format(new Date(report.endDate ?? new Date()), 'yy-MM-dd')}.${fileType}`;

    const contentType = {
      csv: 'text/csv',
      xlsx: 'application/vnd.ms-excel',
      pdf: 'application/pdf',
    }[fileType];

    return new Response(fileStream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (err) {
    console.error('[API][AdminPages][DOWNLOAD API ERROR]', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
