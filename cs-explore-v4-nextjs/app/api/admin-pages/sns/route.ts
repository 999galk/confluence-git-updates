// app/api/sns/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/db';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const message = JSON.parse(rawBody);

    if (message.Type === 'SubscriptionConfirmation' && message.SubscribeURL) {
      await fetch(message.SubscribeURL);
      return NextResponse.json({ confirmed: true });
    }

    if (!message.Message) {
      return NextResponse.json({ error: 'Missing SNS Message' }, { status: 400 });
    }

    const msg = JSON.parse(message.Message);
    const app = msg.application;

    switch (app) {
      case 'revenue-opportunity':
        await saveRevOpp(msg);
        break;
      case 'error_reporting':
        await saveErrorReport(msg);
        break;
      case 'session_score':
        await saveSessionScore(msg);
        break;
      case 'page_comparator':
        await savePageComparator(msg);
        break;
      case 'da_data_request':
        await saveDaDataRequest(msg);
        break;
      case 'out_of_stock_report':
        await saveOutOfStockReport(msg);
        break;
      case 'hsbc_report':
        await saveHsbcReport(msg);
        break;
      case 'file_share_app':
        await saveFileShare(msg);
        break;
      default:
        await saveFrictionAndError(msg);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[SNS] Handler error:', err);
    return NextResponse.json({ error: 'Failed to process SNS message' }, { status: 500 });
  }
}

async function saveHsbcReport(msg: any) {
  await updateStatus('hsbc_reports', msg);
}

async function savePageComparator(msg: any) {
  await updateStatus('page_comparator', msg);
}

async function saveOutOfStockReport(msg: any) {
  await updateStatus('out_of_stock_report', msg);
}

async function saveDaDataRequest(msg: any) {
  await updateStatus('da_reports', msg);
}

async function saveFileShare(msg: any) {
  await updateStatus('file_share', msg);
}

async function saveErrorReport(msg: any) {
  await updateStatus('error_reporting_config', msg);
  await handleReportResult('error_reporting_result', msg);
}

async function saveSessionScore(msg: any) {
  await updateStatus('session_score_config', msg);
  await handleReportResult('session_score_result', msg);
}

async function saveRevOpp(msg: any) {
  await updateStatus('revopp_config', msg);
  await handleReportResult('revopp_result', msg);
}

async function saveFrictionAndError(msg: any) {
  const status = msg.error ? 'failed' : msg.percentage === 100 ? 'completed' : 'running';
  await db.report_config.updateMany({
    where: { id: msg.reportId },
    data: {
      REPORT_IN_PROGRESS: status === 'running' ? 1 : 0,
      REPORT_COMPLETE: status === 'completed' ? 1 : 0,
      LAST_ERROR: msg.error || null,
    },
  });
}

async function updateStatus(table: string, msg: any) {
  const { message, reportId, Results } = msg.Input;
  let data: any = {};

  if (message === 'Task Started...') {
    data.status = 'running';
  } else if (message === 'Task Completed') {
    data.status = 'completed';
    data.payload = JSON.stringify(Results?.[0] || Results || {});
  } else {
    data.status = 'failed';
    data.payload = JSON.stringify(Results?.[0] || Results || {});
  }

  await (db[table as keyof typeof db] as any).updateMany({
    where: { reportId, status: message === 'Task Started...' ? 'saved' : 'running' },
    data,
  });
}

async function handleReportResult(table: string, msg: any) {
  const { taskId, message, Input } = msg;

  const model = db[table as keyof typeof db] as any;

  if (message === 'Task Started...') {
    await model.upsert({
      where: { taskId },
      update: {},
      create: {
        taskId,
        reportId: Input.reportId,
        username: Input.username,
      },
    });
  } else if (message === 'Task Completed' && table === 'revopp_result') {
    await model.updateMany({
      where: { taskId },
      data: {
        result: JSON.stringify({
          likely_QualUsers: msg.likely_QualUsers,
          likely_ROI: msg.likely_ROI,
          conservative_QualUsers: msg.conservative_QualUsers,
          conservative_ROI: msg.conservative_ROI,
        }),
      },
    });
  } else {
    await model.updateMany({
      where: { taskId },
      data: {
        S3BucketName: Input.Results?.S3BucketName,
        s3CSVFileKey: Input.Results?.s3CSVFileKey,
        s3JSONFileKey: Input.Results?.s3JSONFileKey,
        COMPLETION_DATE: new Date(),
        STATUS: 'COMPLETE',
      },
    });
  }
}
