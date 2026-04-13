// app/sns/report-progress/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/db';

// --- Types --------------------------------------------------------------

type AnyObj = Record<string, any>;

type InnerMsg = {
  status?: string;
  message?: string;           // sometimes top-level, sometimes under Input
  Results?: any;              // sometimes top-level, sometimes under Input
  taskId?: string;            // sometimes top-level, sometimes under Input
  reportId?: string;          // sometimes duplicated at top-level
  application?: string;       // e.g., "error_reporting"
  error?: string;
  percentage?: number;
  Input?: {
    message?: string;
    Results?: any;
    taskId?: string;
    reportId?: string;
    username?: string;
    percentage?: number;
    application?: string;
  } & AnyObj;
};

type NormMsg = {
  application?: string;
  message?: string;
  results?: any;
  taskId?: string;
  reportId?: string;
  username?: string | null;
  error?: string;
  percentage?: number;
  raw: InnerMsg;
};

// --- Utils --------------------------------------------------------------

function safeParse<T = any>(text: string): T | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function normalizeMsg(msg: InnerMsg): NormMsg {
  return {
    application: msg.application ?? msg.Input?.application,
    message: msg.message ?? msg.Input?.message,
    results: (msg.Results !== undefined ? msg.Results : msg.Input?.Results),
    taskId: msg.taskId ?? msg.Input?.taskId,
    reportId: msg.reportId ?? msg.Input?.reportId,
    username: msg.Input?.username ?? null,
    error: msg.error,
    percentage: msg.percentage ?? msg.Input?.percentage,
    raw: msg,
  };
}

// Only these tables have a `payload` column
const TABLES_WITH_PAYLOAD: TableKey[] = [
  'da_reports',
  'hsbc_reports',
  'out_of_stock_reports',
  'page_comparator'
];

function toJSONString(val: any): string {
  if (val == null) return 'null';
  if (typeof val === 'string') {
    // If already JSON, keep structure; else wrap
    const parsed = safeParse(val);
    return parsed !== null ? JSON.stringify(parsed) : JSON.stringify({ value: val });
  }
  try {
    return JSON.stringify(val);
  } catch {
    return JSON.stringify({ value: String(val) });
  }
}

// --- Allowed Tables Mapping --------------------------------------------

const allowedTables = {
  revopp_config: db.revopp_config,
  revopp_result: db.revopp_result,
  error_reporting_config: db.error_reporting_config,
  error_reporting_result: db.error_reporting_result,
  session_score_config: db.session_score_config,
  session_score_result: db.session_score_result,
  page_comparator: db.page_comparator,
  da_reports: db.da_reports,
  out_of_stock_reports: db.out_of_stock_reports,
  hsbc_reports: db.hsbc_reports,
};

type TableKey = keyof typeof allowedTables;

// --- Route Handler ------------------------------------------------------

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    console.log('[SNS][RAW]', rawBody.slice(0, 1000)); // keep short-ish

    const outer = safeParse<{
      Type?: string;
      Message?: string;
      SubscribeURL?: string;
    }>(rawBody);

    if (!outer) {
      console.error('[SNS] Invalid JSON body:', rawBody.slice(0, 500));
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    if (outer.Type === 'SubscriptionConfirmation' && outer.SubscribeURL) {
      await fetch(outer.SubscribeURL);
      return NextResponse.json({ confirmed: true });
    }

    if (outer.Type !== 'Notification' || typeof outer.Message !== 'string') {
      return NextResponse.json({ error: 'Unsupported SNS message shape' }, { status: 400 });
    }

    const inner = safeParse<InnerMsg>(outer.Message);
    if (!inner) {
      console.error('[SNS] Inner message is not valid JSON:', outer.Message.slice(0, 500));
      return NextResponse.json({ error: 'Invalid inner SNS Message' }, { status: 400 });
    }

    const m = normalizeMsg(inner);

    console.log('[SNS][IN]', {
      app: m.application,
      message: m.message,
      reportId: m.reportId,
      taskId: m.taskId,
    });

    switch (m.application) {
      case 'revopp':
        await saveRevOpp(m);
        break;
      case 'error_reporting':
        await saveErrorReport(m);
        break;
      case 'session_score':
        await saveSessionScore(m);
        break;
      case 'page_comparator':
        await updateStatus('page_comparator', m);
        break;
      case 'da_data_request':
        await updateStatus('da_reports', m);
        break;
      case 'out_of_stock_report':
        await updateStatus('out_of_stock_reports', m);
        break;
      case 'hsbc_report':
        await updateStatus('hsbc_reports', m);
        break;
      default:
        await saveFrictionAndError(m);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[SNS] Handler error:', err);
    return NextResponse.json({ error: 'Failed to process SNS message' }, { status: 500 });
  }
}

// --- High-level per-application handlers --------------------------------

async function saveRevOpp(m: NormMsg) {
  await updateStatus('revopp_config', m);
  await handleReportResult('revopp_result', m);
}

async function saveErrorReport(m: NormMsg) {
  await updateStatus('error_reporting_config', m);
  await handleReportResult('error_reporting_result', m);
}

async function saveSessionScore(m: NormMsg) {
  await updateStatus('session_score_config', m);
  await handleReportResult('session_score_result', m);
}

async function saveFrictionAndError(m: NormMsg) {
  const status = m.error ? 'failed' : m.percentage === 100 ? 'completed' : 'running';
  if (!m.reportId) return;

  await db.report_config.updateMany({
    where: { id: m.reportId as any }, // adjust if numeric PK
    data: {
      REPORT_IN_PROGRESS: status === 'running' ? 1 : 0,
      REPORT_COMPLETE: status === 'completed' ? 1 : 0,
      LAST_ERROR: m.error || null,
    },
  });
}

// --- Core helpers (use normalized fields) --------------------------------

async function updateStatus(table: TableKey, m: NormMsg) {
  const { message, reportId, results } = m;
  if (!reportId) {
    console.warn('[SNS][updateStatus] missing reportId; skipping');
    return;
  }

  const data: AnyObj = { updatedAt: new Date() };

  if (message === 'Task Started...') {
    data.status = 'running';
  } else if (message === 'Task Completed') {
    data.status = 'completed';
    // Conditionally persist payload only for tables that have that column
    if (TABLES_WITH_PAYLOAD.includes(table) && results !== undefined) {
      data.payload = toJSONString(results);
    }
  } else if (message) {
    data.status = 'failed';
    if (TABLES_WITH_PAYLOAD.includes(table) && results !== undefined) {
      data.payload = toJSONString(results);
    }
  } else {
    console.warn('[SNS][updateStatus] missing message; skipping state change', {
      table,
      reportId,
    });
    return;
  }

  const model = allowedTables[table] as any;

  // saved -> running (on start)
  // running -> completed/failed (on completion/failure)
  const expectedCurrent = message === 'Task Started...' ? 'saved' : 'running';

  const res = await model.updateMany({
    where: { reportId, status: expectedCurrent },
    data,
  });

  if ((res?.count ?? 0) === 0) {
    console.warn('[SNS][updateStatus] No rows matched transition', {
      table,
      reportId,
      expectedCurrent,
      message,
    });
  }
}

async function handleReportResult(table: TableKey, m: NormMsg) {
  const { taskId, message, reportId, username, results } = m;
  const model = allowedTables[table] as any;

  if (!reportId) {
    console.warn('[SNS][handleReportResult] missing reportId; skipping');
    return;
  }

  // Normalize Results (can be stringified JSON sometimes)
  const parsedResults =
    typeof results === 'string' ? safeParse<any>(results) ?? {} : (results ?? {});
  const { S3BucketName, s3CSVFileKey, s3JSONFileKey } = parsedResults;

  if (message === 'Task Started...') {
    await model.upsert({
      where: { reportId }, // reportId is unique in your schema
      update: {
        username: username ?? null,
        taskId: taskId ?? null,
        updatedAt: new Date(),
      },
      create: {
        reportId,
        username: username ?? null,
        taskId: taskId ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    return;
  }

  if (message === 'Task Completed' && table === 'revopp_result') {
    await model.update({
      where: { reportId },
      data: {
        result: JSON.stringify({
          likely_QualUsers: (m.raw as any).likely_QualUsers,
          likely_ROI: (m.raw as any).likely_ROI,
          conservative_QualUsers: (m.raw as any).conservative_QualUsers,
          conservative_ROI: (m.raw as any).conservative_ROI,
        }),
        updatedAt: new Date(),
      },
    });
    return;
  }

  // Generic completion/failure path for other results tables
  await model.update({
    where: { reportId },
    data: {
      S3BucketName: S3BucketName ?? null,
      s3CSVFileKey: s3CSVFileKey ?? null,
      s3JSONFileKey: s3JSONFileKey ?? null,
      updatedAt: new Date(),
    },
  });

  // Optional: quick debug to confirm what we wrote
  console.log('[SNS][RESULTS][SAVED]', { reportId, S3BucketName, s3CSVFileKey, table });
}
