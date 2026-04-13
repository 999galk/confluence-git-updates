import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { format } from 'date-fns';
import { NextRequest } from 'next/server';

// "<email>-<13_digit_timestamp>"
function looksLikeEmailTimestampId(id: string): boolean {
  return /@.+-\d{13}$/.test(id);
}

function normalizeId(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return (raw || '').trim();
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id: rawId } = await context.params;
    const incomingId = normalizeId(rawId);
    console.log('[API][REPORTS] Incoming:', { app, incomingId });

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    let report: any | null = null;
    let effectiveId = incomingId;

    // If ps-docs + id looks like a slug -> resolve by urlSlug (no 'mode'!)
    if (app === 'ps-docs' && !looksLikeEmailTimestampId(incomingId)) {
      const bySlug = await (db as any)[config.model].findFirst({
        where: { urlSlug: incomingId }, // rely on column collation for case-insensitivity
      });

      if (!bySlug) {
        console.error('[API][REPORTS] ps-docs: No report found by urlSlug:', incomingId);
        return new Response('Report not found', { status: 404 });
      }

      // Use the row directly for ps-docs (pdf metadata lives here)
      report = bySlug;
      effectiveId = bySlug.reportId ?? incomingId;
      console.log('[API][REPORTS] ps-docs: Resolved slug → row. effectiveId:', effectiveId);
    }

    // For non-ps-docs OR when incoming id is an email-timestamp -> fetch by reportId
    if (!report) {
      report = await (db as any)[config.model].findFirst({
        where: { reportId: effectiveId },
      });

      if (!report) {
        console.error('[API][REPORTS] Report not found by reportId:', effectiveId);
        return new Response('Report not found', { status: 404 });
      }
    }

    // Determine S3 key & file type
    let s3FileKey: string | undefined;
    let fileType: 'csv' | 'xlsx' | 'pdf' = 'csv';

    if (config.resultModel) {
      const result = await (db as any)[config.resultModel].findFirst({
        where: { reportId: effectiveId },
      });
      s3FileKey = result?.s3CSVFileKey;
    } else if (report.payload) {
      try {
        const payload = typeof report.payload === 'string'
          ? JSON.parse(report.payload)
          : report.payload;

        s3FileKey =
          payload?.s3CSVFileKey ??
          payload?.[0]?.s3CSVFileKey ??
          payload?.s3JSONFileKeys?.[0]?.s3CSVFileKey;

        if (payload?.s3JSONFileKeys?.[0]?.s3XlsxFileKey) fileType = 'xlsx';
      } catch (e) {
        console.error('[API][REPORTS] Failed to parse report.payload:', e);
      }
    } else {
      // ps-docs (and other legacy pdf) path
      s3FileKey = report.fileName;
      fileType = 'pdf';
    }

    if (!s3FileKey) {
      console.error('[API][REPORTS][DOWNLOAD ERROR] s3FileKey not found for reportId/urlSlug:', effectiveId);
      return new Response('s3FileKey not found', { status: 404 });
    }

    // Region/bucket selection (kept as-is)
    const region = report.region === 'eu' ? 'eu-west-1' : 'us-east-1';
    const bucket =
      region === 'eu-west-1'
        ? process.env.AWS_S3_BUCKET_EU
        : process.env.AWS_S3_BUCKET_US;

    const s3 = new S3Client({ region });
    const getCommand = new GetObjectCommand({ Bucket: bucket, Key: s3FileKey });
    const s3Response = await s3.send(getCommand);
    const fileStream = s3Response.Body as ReadableStream;

    // Filename & headers
    const safeReportName = String(report.reportName ?? report.pageName ?? 'report').replace(/\s+/g, '');
    const start = format(new Date(report.startDate ?? report.createdAt ?? new Date()), 'yy-MM-dd');
    const end = format(new Date(report.endDate ?? report.updatedAt ?? new Date()), 'yy-MM-dd');
    const fileName = `${app}-${safeReportName}-${start}-${end}.${fileType}`;

    const contentType =
      fileType === 'csv'
        ? 'text/csv'
        : fileType === 'xlsx'
          ? 'application/vnd.ms-excel'
          : 'application/pdf';

    return new Response(fileStream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (err) {
    console.error('[API][REPORTS][DOWNLOAD API ERROR]', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
