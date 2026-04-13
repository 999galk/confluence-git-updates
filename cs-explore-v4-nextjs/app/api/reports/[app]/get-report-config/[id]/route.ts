import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest } from 'next/server';

function looksLikeEmailTimestampId(id: string): boolean {
  return /@.+-\d{13}$/.test(id);
}
function normalizeId(raw: string): string {
  try { return decodeURIComponent(raw).trim(); } catch { return (raw || '').trim(); }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id: rawId } = await context.params;
    const id = normalizeId(rawId);
    console.log('[API][REPORTS][GetReportConfig] Getting config for app:', app, 'id:', id);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    let report: any | null = null;

    if (app === 'ps-docs' && !looksLikeEmailTimestampId(id)) {
      // ps-docs slug
      report = await (db as any)[config.model].findFirst({ where: { urlSlug: id } });
    } else {
      // by reportId (with optional numeric fallback)
      try {
        report = await (db as any)[config.model].findFirst({ where: { reportId: id } });
      } catch (err: any) {
        if (err?.name === 'PrismaClientValidationError' && err?.message?.includes('Unknown argument `reportId`')) {
          const maybeInt = Number.parseInt(id, 10);
          if (!Number.isNaN(maybeInt)) {
            report = await (db as any)[config.model].findFirst({ where: { id: maybeInt } });
          }
        } else {
          throw err;
        }
      }
    }

    if (!report) return new Response('Report not found', { status: 404 });

    // Small quality-of-life: echo which bucket/key will be attempted
    const region = report.region === 'eu' ? 'eu-west-1' : 'us-east-1';
    const plannedBucket = report.s3Bucket ||
      (region === 'eu-west-1' ? process.env.AWS_S3_BUCKET_EU : process.env.AWS_S3_BUCKET_US);

    return new Response(JSON.stringify({ data: report, plannedBucket }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[API][REPORTS][GET REPORT ERROR]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
