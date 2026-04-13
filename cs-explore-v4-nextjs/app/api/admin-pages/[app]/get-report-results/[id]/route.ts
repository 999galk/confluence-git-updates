import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest } from 'next/server';
import { parse } from 'csv-parse/sync';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id } = await context.params;
    console.log('[API][AdminPages][GetReportResult] Getting results for app:', app, 'id:', id);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    const report = await (db as any)[config.model].findFirst({
      where: { reportId: id },
    });
    if (!report) return new Response('Report not found', { status: 404 });

    let summary = null;
    let s3FileKey: string | undefined;

    if (config.resultModel) {
      const result = await (db as any)[config.resultModel].findFirst({
        where: { reportId: id },
      });

      if (app === 'revenue-opportunity' && result?.result) {
        const parsedResult = JSON.parse(result.result);
        summary = {
          likely_QualUsers: parsedResult.likely_QualUsers,
          likely_ROI: parsedResult.likely_ROI,
          conservative_QualUsers: parsedResult.conservative_QualUsers,
          conservative_ROI: parsedResult.conservative_ROI,
          projectId: report.projectId,
          mappingId: report.mappingId,
          pageId: report.pageId,
          goalId: report.goalId,
          startDate: report.startTime,
          endDate: report.endTime,
          mappingName: parsedResult.mappingName || '',
          pageName: parsedResult.pageName || '',
          goalName: parsedResult.goalName || '',
          projectName: parsedResult.projectName || '',
        };
      }

      s3FileKey = result?.s3CSVFileKey;
    } else if (report.payload) {
      const payload = JSON.parse(report.payload);
      s3FileKey = payload?.s3CSVFileKey ?? payload?.s3JSONFileKeys?.[0]?.s3CSVFileKey;
    } else {
      s3FileKey = report.fileName;
    }

    if (!s3FileKey) return new Response('s3FileKey not found', { status: 404 });

    const region = report.region === 'eu' ? 'eu-west-1' : 'us-east-1';
    const bucket = region === 'eu-west-1'
      ? process.env.AWS_S3_BUCKET_EU
      : process.env.AWS_S3_BUCKET_US;

    const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3');
    const s3 = new S3Client({ region });
    const command = new GetObjectCommand({ Bucket: bucket, Key: s3FileKey });
    const response = await s3.send(command);

    // 🔧 Fix: Read file correctly depending on type
    if (app === 'ps-docs') {
      const buffer = await response.Body?.transformToByteArray();
      if (!buffer) return new Response('Empty PDF file', { status: 404 });

      return new Response(Buffer.from(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="${encodeURIComponent(report.fileName || 'report.pdf')}"`,
        },
      });
    }

    // 📄 For all other apps – parse CSV string
    const body = await response.Body?.transformToString();
    if (!body) return new Response('Empty file', { status: 404 });

    const records = parse(body, {
      columns: true,
      skip_empty_lines: true,
    });

    return new Response(JSON.stringify({
      data: records,
      headers: Object.keys(records[0] || {}),
      summary,
      reportMeta: report,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('[GetReportResult ERROR]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
