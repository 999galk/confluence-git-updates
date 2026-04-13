import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest } from 'next/server';
import { parse } from 'csv-parse/sync';

function looksLikeEmailTimestampId(id: string): boolean {
  return /@.+-\d{13}$/.test(id);
}
function normalizeId(raw: string): string {
  try { return decodeURIComponent(raw).trim(); } catch { return (raw || '').trim(); }
}

// Make safe (literal) regex from string
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function hasToken(haystack: string | undefined, token: string | undefined) {
  return !!(haystack && token && haystack.includes(token));
}

// Swap a token in both raw and URL-encoded forms; return unique variants
function swapTokenAll(key: string, fromToken: string, toToken: string): string[] {
  const out = new Set<string>();
  out.add(key);
  if (!fromToken || !toToken) return [...out];

  const fromEnc = encodeURIComponent(fromToken);
  const toEnc = encodeURIComponent(toToken);

  const variants: Array<[RegExp, string]> = [
    [new RegExp(esc(fromToken), 'g'), toToken],
    [new RegExp(esc(fromEnc), 'g'), toEnc],
  ];

  for (const [re, rep] of variants) {
    if (re.test(key)) out.add(key.replace(re, rep));
  }
  return [...out];
}

function swapProdDevLabel(s: string): string {
  if (s.includes('-prod')) return s.replace(/-prod/g, '-dev');
  if (s.includes('-dev')) return s.replace(/-dev/g, '-prod');
  return s;
}

function buildBucketCandidates(primaryBucket?: string, region?: string): string[] {
  // Prefer the row's bucket if present; otherwise fall back to env by region.
  const inferred =
    region === 'eu-west-1'
      ? process.env.AWS_S3_BUCKET_EU
      : process.env.AWS_S3_BUCKET_US;

  const set = new Set<string>();
  if (primaryBucket) set.add(primaryBucket);
  if (inferred) set.add(inferred);

  // Add env-swapped variant of each (dev<->prod) to be resilient to data drift
  for (const b of [...set]) set.add(swapProdDevLabel(b));
  return [...set].filter(Boolean) as string[];
}

function buildPsDocsKeyCandidates(params: {
  key: string;
  urlSlug?: string | null;
  reportId?: string | null;
}) {
  const { key, urlSlug, reportId } = params;
  const candidates = new Set<string>();
  if (key) candidates.add(key);

  // Only try slug->reportId if the key actually contains the slug
  if (hasToken(key, urlSlug) && reportId) {
    for (const k2 of swapTokenAll(key, urlSlug!, reportId)) candidates.add(k2);
  }

  // Only try reportId->slug if the key actually contains the reportId
  if (hasToken(key, reportId) && urlSlug) {
    for (const k2 of swapTokenAll(key, reportId!, urlSlug)) candidates.add(k2);
  }

  // Also include a variant with prod/dev segment inside the KEY swapped (folder naming),
  // but only as a last resort; we’ll prioritize bucket changes first.
  for (const k of [...candidates]) candidates.add(swapProdDevLabel(k));

  return [...candidates];
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id: rawId } = await context.params;
    const id = normalizeId(rawId);
    console.log('[API][REPORTS][GetReportResult] Getting results for app:', app, 'id:', id);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    // --- Resolve report (ps-docs: by slug; others/by-id: by reportId) ---
    let report: any | null = null;
    let effectiveReportId: string | null = null;

    if (app === 'ps-docs' && !looksLikeEmailTimestampId(id)) {
      const bySlug = await (db as any)[config.model].findFirst({ where: { urlSlug: id } });
      if (!bySlug) return new Response('Report not found', { status: 404 });
      report = bySlug;
      effectiveReportId = bySlug.reportId ?? null; // may be null for ps-docs
    } else {
      report = await (db as any)[config.model].findFirst({ where: { reportId: id } });
      if (!report) return new Response('Report not found', { status: 404 });
      effectiveReportId = id;
    }

    // --- Build summary / s3FileKey ---
    let summary: any = null;
    let s3FileKey: string | undefined;

    if (config.resultModel) {
      const result = effectiveReportId
        ? await (db as any)[config.resultModel].findFirst({ where: { reportId: effectiveReportId } })
        : null;

      if (app === 'revenue-opportunity' && result?.result) {
        const parsedResult = JSON.parse(result.result);
        const reportConfig = JSON.parse(report.config);
        summary = {
          likely_QualUsers: parsedResult.likely_QualUsers || '',
          likely_ROI: parsedResult.likely_ROI || '',
          conservative_QualUsers: parsedResult.conservative_QualUsers || '',
          conservative_ROI: parsedResult.conservative_ROI || '',
          projectId: reportConfig.projectId || '',
          mappingId: reportConfig.mappingId || '',
          pageId: reportConfig.pageId || '',
          goalId: reportConfig.goalId || '',
          startDate: reportConfig.startDate || '',
          endDate: reportConfig.endDate || '',
          mappingName: parsedResult.mappingName || '',
          pageName: parsedResult.pageName || '',
          goalName: parsedResult.goalName || '',
          projectName: parsedResult.projectName || '',
        };
      } else {
        s3FileKey = result?.s3CSVFileKey;
      }
    } else if (report.payload) {
      const payload = typeof report.payload === 'string' ? JSON.parse(report.payload) : report.payload;
      s3FileKey =
        payload?.s3CSVFileKey ??
        payload?.[0]?.s3CSVFileKey ??
        payload?.s3JSONFileKeys?.[0]?.s3CSVFileKey;
    } else {
      // ps-docs PDFs: fileName column is the S3 key
      s3FileKey = report.fileName;
    }

    if (app === 'revenue-opportunity') {
      return new Response(JSON.stringify({ data: [], headers: [], summary, reportMeta: report }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!s3FileKey) return new Response('s3FileKey not found', { status: 404 });

    const region = report.region === 'eu' ? 'eu-west-1' : 'us-east-1';

    // >>> Use the bucket from the row if present <<<
    const bucketCandidates = buildBucketCandidates(report.s3Bucket, region);

    // ---- Build key candidates (generic; no hard-coded prefixes) ----
    const keyCandidates =
      app === 'ps-docs'
        ? buildPsDocsKeyCandidates({
            key: s3FileKey,
            reportId: effectiveReportId ?? undefined,
            urlSlug: report.urlSlug,
          })
        : [s3FileKey];

    const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3');
    const s3 = new S3Client({ region });

    let response: any = null;
    let chosenBucket: string | null = null;
    let chosenKey: string | null = null;
    let lastErr: any = null;

    // Try buckets in priority order, and within each, keys in priority order
    for (const bucket of bucketCandidates) {
      for (const key of keyCandidates) {
        try {
          console.log('[API][REPORTS][ps-docs] Trying', { bucket, key });
          response = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
          chosenBucket = bucket;
          chosenKey = key;
          lastErr = null;
          break;
        } catch (e: any) {
          lastErr = e;
          const code = e?.Code || e?.name;
          // If it's not a simple "NoSuchKey", bail early for this bucket/key
          if (code && String(code) !== 'NoSuchKey') break;
        }
      }
      if (response) break;
    }

    if (!response) {
      console.error('[API][REPORTS][GetReportResult] All bucket/key candidates failed.', {
        lastError: lastErr?.Code || lastErr?.name,
        lastMessage: lastErr?.message,
        triedBuckets: bucketCandidates,
        triedKeys: keyCandidates,
        region,
      });
      return new Response('s3 object not found (after fallbacks)', { status: 404 });
    }

    // --- ps-docs is PDF; return inline ---
    if (app === 'ps-docs') {
      const buffer = await response.Body?.transformToByteArray();
      if (!buffer) return new Response('Empty PDF file', { status: 404 });
      // (optional) persist the resolved bucket/key back to DB here.
      return new Response(Buffer.from(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="${encodeURIComponent(report.fileName || 'report.pdf')}"`,
          'X-Resolved-Bucket': chosenBucket || '',
          'X-Resolved-Key': chosenKey || '',
        },
      });
    }

    // --- Others parse CSV ---
    const body = await response.Body?.transformToString();
    if (!body) return new Response('Empty file', { status: 404 });

    const records = parse(body, { columns: true, skip_empty_lines: true });

    return new Response(
      JSON.stringify({
        data: records,
        headers: Object.keys(records[0] || {}),
        summary,
        reportMeta: report,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[API][REPORTS][GetReportResult ERROR]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
