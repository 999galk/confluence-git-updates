// lib/reportSaveHandlers.ts
import { db } from '@/lib/db/db';
import { sendToSqs } from '@/lib/aws/awsSendSqs';
import { buildReportParams } from '@/lib/aws/buildSqsParams';
import { htmlEncode } from 'htmlencode';
import { saveToDb, updateInDb } from '@/lib/reports/reportDbOps';
import { getRevoppEmailHtml } from '@/lib/emailTemplates/revoppEmailTemplate';
import omit from 'lodash/omit';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import fs from 'fs';
import path from 'path';

export async function saveReport(app: string, payload: any) {
  console.log('[LIB][REPORTS][saveReport] payload:', payload);
  const epochTime = Math.floor(Date.now());
  payload.newReport = false;
  if (payload.reportId == undefined) {
    payload.newReport = true;
    payload.reportId = payload.username + '-' + epochTime;
  }
  if (payload.projectId) {
    const projectRes = await fetch(`https://projects.csq.io/v1/projects/${payload.projectId}`);
    const projectData = await projectRes.json();
    payload.storageLocation = projectData.payload.storageLocation;
    payload.region = ['eu-west-1', 'northeurope'].includes(payload.storageLocation) ? 'eu' : 'us';
    payload.regionUnstripted = ['eu-west-1', 'us-east-1'].includes(payload.storageLocation) ? payload.region : `${payload.region}-azure`;
    payload.projectName = projectData.payload.name;
  } else {
    payload.region = 'eu'
  }
  payload.awsRegionVar = `AWS_REGION_${payload.region.toUpperCase()}`
  payload.environment = (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'staging') ? 'dev' : 'prod';
  payload.startDate ??= payload.startTime || new Date().toISOString();;
  payload.endDate ??= payload.endTime || new Date().toISOString();;
  const startTime = payload.startTime || payload.startDate || new Date().toISOString();;
  payload.startTime = new Date(startTime).toISOString();
  const endTime = payload.endTime || payload.endDate || new Date().toISOString();;
  const end = new Date(endTime).setHours(23, 59, 59, 999);
  payload.endTime = new Date(end).toISOString();
  payload.timestamp = new Date(Number(epochTime))

  switch (app) {
    case 'csm-reports':
      return await saveCSMReport(payload);
    case 'hsbc-report':
      return await saveHSBCReport(payload);
    case 'out-of-stock-report':
      return await saveStockReport(payload);
    case 'error-reporting':
      return await saveErrorReport(payload);
    case 'frustration-score':
      return await saveFrustrationReport(payload);
    case 'revenue-opportunity':
      return await saveRevoppReport(payload);
    case 'page-comparator':
      return await savePageComparatorReport(payload);
    case 'ps-docs':
      return await savePSDocsReport(payload);
    case 'thg-bookings':
      return await saveThgBookingsReport(payload);
    default:
      throw new Error(`Unsupported app: ${app}`);
  }
}

async function sendThgBookingsEmail(payload: any) {
  console.log('sendThgBookingsEmail payload:', payload);
  try {
    const htmlTemplatePath = path.resolve(process.cwd(), 'public/html/email_template.html');
    let template = '';
    try {
      template = fs.readFileSync(htmlTemplatePath, 'utf8');
    } catch (err) {
      console.error('[sendThgBookingsEmail] Error reading template:', err);
      return;
    }

    const origin = process.env.NEXT_PUBLIC_BASE_URL;
    const link =
      payload.method === 'approve'
        ? `${origin}/thg-bookings`
        : `${origin}/reports/thg-bookings/edit/${payload.id}`;

    let channelHtml = '';
    try {
      const items = JSON.parse(payload.channelDeliverables); // parse the string
      channelHtml = `
    <table style="width:100%; border-collapse:collapse; font-family:Arial,sans-serif; font-size:14px;">
      <thead>
        <tr>
          <th style="text-align:left; border-bottom:1px solid #ccc; padding:4px;">Channel</th>
          <th style="text-align:left; border-bottom:1px solid #ccc; padding:4px;">Deliverable</th>
        </tr>
      </thead>
      <tbody>
        ${items.map((item: any) => `
          <tr>
            <td style="vertical-align:top; border-bottom:1px solid #eee; padding:4px;">${item.channel}</td>
            <td style="vertical-align:top; border-bottom:1px solid #eee; padding:4px;">${item.deliverable}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
    } catch (err) {
      console.error('Error parsing channelDeliverables:', err);
      channelHtml = '<p>No channel deliverables provided.</p>';
    }
    console.log('channelHtml:', channelHtml);


    let html = template
      .replace('${config.campaignName}', `${payload.campaignName}`)
      .replace('${config.campaignName}', `${payload.campaignName}`)
      .replace('${config.method}', payload.method === 'approve' ? 'Approved' : 'Saved')
      .replace('${config.website}', `${payload.website}`)
      .replace('${config.brand}', `${payload.brand}`)
      .replace('${config.channel}', channelHtml)
      .replace('${config.dateRange}', `${payload.startDate} - ${payload.endDate}`)
      .replace('${link}', link)
      .replace('${config.action}', payload.method === 'approve'
        ? `<p>See in Campaigns Calendar</p>`
        : `<p>In order to approve it please go to the campaign page</p>`);

    const recipients = payload.emailRecipients
      ? payload.emailRecipients.split(',').map((e: string) => e.trim())
      : [];
    // Add your default
    if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'staging') {
      recipients.push('gal.kol@contentsquare.com');
    }

    if (recipients.length === 0) {
      console.warn('[sendThgBookingsEmail] No recipients found.');
      return;
    }

    const ses = new SESClient({ region: process.env.AWS_REGION_US || 'us-east-1' });
    const command = new SendEmailCommand({
      Destination: { ToAddresses: recipients },
      Message: {
        Body: {
          Html: { Charset: 'UTF-8', Data: html },
          Text: { Charset: 'UTF-8', Data: JSON.stringify(payload, null, 2) },
        },
        Subject: {
          Charset: 'UTF-8',
          Data: `[Confirmation] Campaign ${payload.campaignName} has been ${payload.method === 'approve' ? 'approved' : 'saved'}`,
        },
      },
      Source: 'noreply@beta.contentsquare.com',
      ReplyToAddresses: ['noreply@beta.contentsquare.com'],
    });

    const result = await ses.send(command);
    console.log('[sendThgBookingsEmail] SES result:', result);
  } catch (err) {
    console.error('[sendThgBookingsEmail] Failed to send email:', err);
  }
}

async function saveThgBookingsReport(payload: any) {
  console.log('[LIB][REPORTS][saveThgBookingsReport] raw payload:', payload);

  // Parse if it's a string
  let channelDeliverables = [];
  try {
    if (typeof payload.channelDeliverables === 'string') {
      channelDeliverables = JSON.parse(payload.channelDeliverables);
    } else if (Array.isArray(payload.channelDeliverables)) {
      channelDeliverables = payload.channelDeliverables;
    }
  } catch (e) {
    console.error('[saveThgBookingsReport] Failed to parse channel_deliverable:', e);
  }

  const dbData = {
    username: payload.username,
    campaignId: payload.campaignId || payload.reportId,
    campaignName: payload.campaignName,
    startDate: payload.startDate,
    endDate: payload.endDate,
    website: payload.website,
    brand: payload.brand,
    regionRadio: payload.regionRadio || null,
    linkAsset: payload.linkAsset || null,
    retailMedia: payload.retailMedia,
    CTA: payload.CTA,
    brandBudgetConfirm: payload.brandBudgetConfirm == 1 ? true : false,
    poNumber: payload.poNumber,
    poStatus: payload.poStatus || null,
    discount: payload.discount,
    margin: payload.margin,
    objectives: payload.objectives,
    audiences: payload.audiences,
    comments: payload.comments,
    emailRecipients: payload.emailRecipients,
    channel_deliverable: channelDeliverables,
    status: payload.method === 'approve' ? 'Approved' : 'Pending approval',
    ...(payload.newReport
      ? { createdAt: new Date(), updatedAt: new Date() }
      : { updatedAt: new Date() }),
  };

  console.log('[LIB][REPORTS][saveThgBookingsReport] dbData:', dbData);

  let dbRes;
  if (payload.newReport) {
    dbRes = await db.thg_campaigns.create({ data: dbData });
    // ✅ Add the newly created id to the payload
    payload.id = dbRes.id;
  } else {
    dbRes = await db.thg_campaigns.update({
      where: { id: parseInt(payload.id) },
      data: dbData,
    });
  }

  await sendThgBookingsEmail(payload);
  return { status: 'saved', db: dbRes };
}

async function savePSDocsReport(payload: any) {
  console.log('[LIB][REPORTS][savePSDocsReport] payload:', payload);
  payload.application = 'file_share_app';

  const s3BucketVar = `AWS_S3_BUCKET_${payload.region.toUpperCase()}`
  const awsRegionVar = `AWS_REGION_${payload.region.toUpperCase()}`

  payload.s3Bucket = process.env[s3BucketVar];

  if (!payload.pdfFile || !payload.pdfFile.name) {
    throw new Error('Missing PDF file upload');
  }

  // Check if slug already exists for new report
  const existing = await db.file_info.findFirst({
    where: { urlSlug: payload.urlSlug },
  });

  if (payload.newReport && existing) {
    return { status: 'urlSlug alreadyExists' };
  }

  const s3FileKey = `Reports/File-Share-App-${payload.environment}/${payload.fileCategory}/${payload.urlSlug}-${payload.timestamp}.pdf`;

  const s3Client = new S3Client({ region: process.env[awsRegionVar] });
  const buffer = await payload.pdfFile.buffer;

  const putCommand = new PutObjectCommand({
    Bucket: payload.s3Bucket,
    Key: s3FileKey,
    Body: Buffer.from(buffer),
    ContentType: 'application/pdf',
  });

  try {
    const result = await s3Client.send(putCommand);
    const status = result.ETag ? 'completed' : 'failed';

    const commonData = {
      username: payload.username,
      reportId: payload.reportId,
      fileCategory: payload.fileCategory,
      fileDescription: payload.fileDescription,
      pageName: payload.pageName,
      urlSlug: payload.urlSlug,
      status,
      region: payload.region,
      s3Bucket: payload.s3Bucket,
      fileName: s3FileKey,
    };

    const dbRes = payload.newReport
      ? await db.file_info.create({ data: commonData })
      : await db.file_info.update({ where: { reportId: payload.reportId }, data: commonData });

    return { status: status, db: dbRes };
  } catch (err) {
    console.error('[savePSDocsReport] Upload failed:', err);
    if (payload.newReport) {
      await db.file_info.create({
        data: {
          ...payload,
          reportId: payload.reportId,
          status: 'failed',
          fileName: s3FileKey,
        },
      });
    } else {
      await db.file_info.update({
        where: { reportId: payload.reportId },
        data: { status: 'failed', fileName: s3FileKey },
      });
    }

    return { status: 'failed', error: err };
  }
}

async function saveStockReport(payload: any) {
  console.log('[LIB][REPORTS][saveStockReport] payload:', payload);
  payload.application = 'out_of_stock_report';

  // Get query data
  const query = await db.reports_queries.findFirst({
    where: { name: payload.application },
  });

  // Enrich params
  payload.projectId = 4943;
  payload.projectName = 'Marks_Spencer';
  payload.region = 'eu';
  payload.storageLocation = 'eu-west-1'
  payload.application = 'out_of_stock_report';
  payload.sqlQuery = query?.sqlContent
  payload.queryName = query?.name
  payload.inputParams = payload.inputParams || {}
  payload.limit = 10000

  const sqsParams = buildReportParams({
    config: payload,
    limit: 50000,
    s3ReportsFolder: "Out-Of-Stock-Report",
    ReportName: "Out Of Stock Report",
    sendSES: false
  });

  const merged = { ...sqsParams, ...payload };
  console.log('[LIB][REPORTS][saveStockReport] Data merged before SQS and DB creation:', merged);

  const model = 'out_of_stock_reports';
  const dbData = {
    username: payload.username,
    reportId: payload.reportId,
    inputParams: JSON.stringify(payload.inputParams),
    timestamp: payload.timestamp,
    status: 'saved',
    projectId: +payload.projectId,
    projectName: payload.projectName,
    region: payload.region,
    startTime: payload.startTime,
    endTime: payload.endTime,
    ...(payload.newReport ? { createdAt: new Date(), updatedAt: new Date() } : { updatedAt: new Date() }),
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { id: payload.id }, dbData);

  console.log('[LIB][REPORTS][saveStockReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_OUT_OF_STOCK_${payload.region.toUpperCase()}`
  const sqsQueue = process.env[sqsQueueVar]

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, merged, payload.awsRegionVar);

  console.log('[LIB][REPORTS][saveStockReport] SQS Response:', sqsRes);

  return reportResponse;
}

async function savePageComparatorReport(payload: any) {
  console.log('[LIB][REPORTS][savePageComparatorReport] payload:', payload);

  // payload.regionName = payload.region
  // payload.region = payload.region == "eu" ? "eu-west-1" : "us-east-1"
  payload.application = "page_comparator"
  payload.mappingIds = (payload.mappingId || '').split(',').map((id: string) => id.trim()).filter(Boolean);

  console.log('[LIB][REPORTS][savePageComparatorReport] Data merged before SQS and DB creation:', payload);

  const model = 'page_comparator';
  const dbData = {
    username: payload.username,
    reportId: payload.reportId,
    projectName: payload.projectName,
    projectId: +payload.projectId,
    mappingIds: (payload.mappingIds).toString(),
    startTime: payload.startTime,
    endTime: payload.endTime,
    region: payload.region,
    timestamp: (Number(Math.floor(Date.now()))).toString(),
    status: "saved",
    ...(payload.newReport ? { createdAt: new Date(), updatedAt: new Date() } : { updatedAt: new Date() }),
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { id: payload.id }, dbData);

  console.log('[LIB][REPORTS][savePageComparatorReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_PAGE_COMPARATOR_EXPORT_${payload.region.toUpperCase()}`
  const sqsQueue = process.env[sqsQueueVar]

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, payload, payload.awsRegionVar);
  console.log('[LIB][REPORTS][saveCSMReport] SQS Response:', sqsRes);

  return reportResponse;
}

async function saveRevoppReport(payload: any) {
  console.log('[LIB][REPORTS][saveRevoppReport] payload:', payload);
  payload.application = "revopp";

  // Get Mapping Name
  const mappingRes = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cs-project/get-mappings?projectId=${payload.projectId}`);
  const mappingJson = await mappingRes.json();
  const mappingName = mappingJson.data.find((m: any) => m.id === +payload.mappingId).value;

  // Get Page Name
  const pageRes = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cs-project/get-pages?projectId=${payload.projectId}&mappingId=${payload.mappingId}`);
  const pageJson = await pageRes.json();
  const pageName = pageJson.data.find((p: any) => p.id === +payload.pageId).text;

  // Get Goal Name
  const goalRes = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cs-project/get-goals?projectId=${payload.projectId}`);
  const goalJson = await goalRes.json();
  let goalName = { name: "All E-Commerce: Buyers vs Non-Buyers" };
  if (+payload.goalId !== 0) {
    const specificGroup = goalJson.data.find((g: any) => g.text === "Select specific Goal Id");
    const goalMatch = specificGroup?.children.find((g: any) => g.id === +payload.goalId);
    if (goalMatch) goalName = { name: goalMatch.text };
  }

  let reportEmailSubject = `[CS-Explore] ${payload.username}, Your ${payload.projectName} Revenue Opportunity report is here!`;
  let reportEmailHTMLBody = getRevoppEmailHtml({
    username: payload.username,
    projectName: payload.projectName,
    projectId: +payload.projectId,
    startDate: payload.startDate,
    endDate: payload.endDate,
    deviceType: +payload.deviceId,
    mappingId: +payload.mappingId,
    pageId: +payload.pageId,
    goalId: +payload.goalId,
    likely_QualUsers: '...',
    likely_ROI: '...',
    conservative_QualUsers: '...',
    conservative_ROI: '...',
  });

  reportEmailHTMLBody = reportEmailHTMLBody.replace((/\s+|\r\n|\n|\r/gm), " ");

  const reportConfig = {
    ...payload,
    mappingName,
    pageName,
    goalName: goalName.name,
    reportEmailSubject,
    reportEmailHTMLBody,
    reportEmail: payload.username,
    startDate: payload.startDate,
    endDate: payload.endDate,
    deviceType: +payload.deviceId,
  }

  let jsonConfig = omit(reportConfig, ['reportEmailSubject', 'reportEmailHTMLBody']);
  console.log('[LIB][REPORTS][saveRevoppReport] Data merged before SQS and DB creation:', jsonConfig);

  const model = 'revopp_config';
  const dbData = {
    reportId: payload.reportId,
    username: payload.username,
    projectId: +payload.projectId,
    deviceType: +payload.deviceId,
    mappingId: +payload.mappingId,
    pageId: +payload.pageId,
    goalId: +payload.goalId,
    region: payload.region,
    config: JSON.stringify(jsonConfig),
    status: 'saved',
    ...(payload.newReport ? { createdAt: new Date(), updatedAt: new Date() } : { updatedAt: new Date() }),
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { reportId: payload.reportId }, dbData);

  console.log('[LIB][REPORTS][saveRevoppReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_CLICKHOUSE_${payload.region.toUpperCase()}`;
  const sqsQueue = process.env[sqsQueueVar];

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, reportConfig, payload.awsRegionVar);
  console.log('[LIB][REPORTS][saveRevoppReport] SQS Response:', sqsRes);

  return reportResponse;
}

function normalizeFrustrationPayload(payload: any) {
  const filters = (payload.filter || []).filter((val: any) => val.value !== '').map((val: any) => ({
    "Field Name": "Location",
    "Operator": val.operator,
    "OR Group": val.or_group,
    "Value": val.value,
    "Exclude": 'exclude' in val,
    "FilterChecked": true
  }));

  payload.Filters = filters;
  payload.MaxAmount = +payload.maxAmount;
  payload.PageScoreThreshold = +payload.PageScoreThreshold;
  payload.showOnlyResultsWithReplay = !!+payload.showOnlyResultsWithReplay;
  payload.SendDetailedReport = +!!payload.SendDetailedReport;

  delete payload.filter;
  delete payload.maxAmount;

  return payload;
}

async function saveFrustrationReport(payload: any) {
  console.log('[LIB][REPORTS][saveFrustrationReport] payload:', payload);
  payload.application = "session_score";

  const query = await db.reports_queries.findFirst({
    where: {
      name: payload.SendDetailedReport == 1 ? `${payload.application}_detailed` : payload.application
    }
  });

  payload = normalizeFrustrationPayload(payload);

  payload.sqlQuery = query?.sqlContent;
  payload.reportName = htmlEncode(payload.reportName);
  payload.reportDescription = htmlEncode(payload.reportDescription);
  Array.isArray(payload.deviceId) && (payload.deviceId = payload.deviceId.join(','));
  payload.taskId = payload.reportId;
  payload.method = "run";

  const sesConfig = {
    SES: {
      Templates: { success: 'cs_session_score_success' },
      Vars: {
        report_name: payload.reportName,
        report_description: payload.reportDescription,
        project_name: payload.projectName,
        start_date: payload.startTime,
        end_date: payload.endTime,
        download_link: `${process.env.NEXT_PUBLIC_BASE_URL}/frustration-score/view/${payload.reportId}`
      }
    }
  };

  const sqsParams = buildReportParams({
    config: payload,
    limit: 10000,
    s3ReportsFolder: "Session-Score-Reports",
    ReportName: "Session Score",
    sendSES: true
  });

  const merged = { ...sesConfig, ...sqsParams, ...payload };
  console.log('[LIB][REPORTS][saveFrustrationReport] Data merged before SQS and DB creation:', merged);

  const model = 'session_score_config';
  const dbData = {
    username: merged.username,
    reportId: merged.reportId,
    reportName: merged.reportName,
    reportDescription: merged.reportDescription,
    projectId: +merged.projectId,
    recurring: (merged.isRecurring ? merged.recurring : ''),
    startDate: merged.startDate,
    endDate: merged.endDate,
    deviceId: merged.deviceId,
    region: merged.region,
    status: 'saved',
    maxAmount: merged.maxAmount,
    filters: JSON.stringify(merged.filter),
    showOnlyResultsWithReplay: +merged.showOnlyResultsWithReplay,
    SendDetailedReport: merged.SendDetailedReport,
    PageScoreThreshold: +merged.PageScoreThreshold,
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { reportId: payload.reportId }, dbData);

  console.log('[LIB][REPORTS][saveFrustrationReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_SESSION_SCORE_${payload.region.toUpperCase()}`;
  const sqsQueue = process.env[sqsQueueVar];

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, merged, payload.awsRegionVar);
  console.log('[LIB][REPORTS][saveFrustrationReport] SQS Response:', sqsRes);

  return reportResponse;
}

async function saveErrorReport(payload: any) {
  console.log('[LIB][REPORTS][saveErrorReport] payload:', payload);

  payload.application = "error_reporting"

  // Get query data
  const query = await db.reports_queries.findFirst({
    where: { name: payload.application },
  });

  // Enrich params
  payload.sqlQuery = query?.sqlContent
  payload.reportName = htmlEncode(payload.reportName);
  payload.reportDescription = htmlEncode(payload.reportDescription);
  // payload.username = env.req.session.username;
  let status = "";
  Array.isArray(payload.deviceId) && (payload.deviceId = payload.deviceId.join(','));
  payload.taskId = payload.reportId
  payload.method = "run"

  // Set SES Params
  const sesConfig = {
    SES: {
      Templates: {
        success: 'error_reporting-success',
      },
      Vars: {
        report_name: payload.reportName,
        report_description: payload.reportDescription,
        project_name: payload.projectName,
        start_date: payload.startTime,
        end_date: payload.endTime,
        download_link: `${process.env.NEXT_PUBLIC_BASE_URL}/error-reporting/view/${payload.reportId}`
      },
    }
  };

  const sqsParams = buildReportParams({
    config: payload,
    limit: 10000,
    s3ReportsFolder: "Error-Reports",
    ReportName: "Error Reporting",
    sendSES: true
  });

  const merged = { ...sesConfig, ...sqsParams, ...payload };
  console.log('[LIB][REPORTS][saveErrorReport] Data merged before SQS and DB creation:', merged);

  const model = 'error_reporting_config';
  const dbData = {
    username: merged.username,
    reportId: merged.reportId,
    reportName: merged.reportName,
    reportDescription: merged.reportDescription,
    projectId: +merged.projectId,
    startDate: merged.startDate,
    endDate: merged.endDate,
    deviceId: merged.deviceId,
    region: merged.region,
    status: 'saved'
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { reportId: payload.reportId }, dbData);

  console.log('[LIB][REPORTS][saveErrorReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_ERROR_REPORTING_${payload.region.toUpperCase()}`
  const sqsQueue = process.env[sqsQueueVar]

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, merged, payload.awsRegionVar);

  console.log('[LIB][REPORTS][saveErrorReport] SQS Response:', sqsRes);

  return reportResponse;
}

async function saveCSMReport(payload: any) {
  console.log('[LIB][REPORTS][saveCSMReport] payload:', payload);

  const query = await db.da_reports_query.findFirst({
    where: { id: parseInt(payload.queryId) },
  });

  payload.application = "da_data_request"
  payload.sqlQuery = query?.sqlContent
  payload.inputParams = payload.inputParams || {}

  const sqsParams = buildReportParams({
    config: payload,
    limit: 5000,
    s3ReportsFolder: "Da-Data-Request",
    ReportName: "DA Data Request",
    sendSES: false,
  });
  console.log('[LIB][REPORTS][saveCSMReport] Data merged before SQS and DB creation:', sqsParams);

  const model = 'da_reports';
  const dbData = {
    username: payload.username,
    reportId: payload.reportId,
    queryId: Number(payload.queryId),
    timestamp: payload.timestamp,
    status: "saved",
    projectId: parseInt(payload.projectId),
    projectName: payload.projectName.toString(),
    region: payload.region,
    startTime: payload.startTime,
    endTime: payload.endTime,
    ...(payload.newReport ? { createdAt: new Date(), updatedAt: new Date() } : { updatedAt: new Date() }),
    inputParams: JSON.stringify(payload.inputParams)
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { id: payload.id }, dbData);

  console.log('[LIB][REPORTS][saveCSMReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_DA_DATA_REQUEST_${payload.region.toUpperCase()}`
  const sqsQueue = process.env[sqsQueueVar]

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, sqsParams, payload.awsRegionVar);
  console.log('[LIB][REPORTS][saveCSMReport] SQS Response:', sqsRes);

  return reportResponse;
}

async function saveHSBCReport(payload: any) {
  console.log('[LIB][REPORTS][saveHSBCReport] payload:', payload);

  // Get query data
  const query = await db.clients_reports_query.findFirst({
    where: { id: parseInt(payload.queryId) },
  });

  // Enrich params
  payload.sqlQuery = query?.sqlContent
  payload.queryName = query?.name
  payload.application = 'hsbc_report'
  payload.inputParams = payload.inputParams || {}
  payload.emailRecipients = payload.username
  payload.limit = 10000

  // Set SES Params
  const sesConfig = {
    SES: {
      Templates: {
        success: 'cs_hsbc_report_success',
      },
      Vars: {
        report_name: payload.queryName,
        report_description: payload.application,
        project_name: payload.projectName,
        start_date: payload.startTime,
        end_date: payload.endTime,
        download_link: `${process.env.NEXT_PUBLIC_BASE_URL}/api/hsbc-report/download-report/${payload.reportId}`,
      },
    }
  };

  const merged = { ...sesConfig, ...payload };
  console.log('[LIB][REPORTS][saveHSBCReport] Data merged before SQS and DB creation:', merged);

  const model = 'hsbc_reports';
  const dbData = {
    username: merged.username,
    reportId: merged.reportId,
    inputParams: JSON.stringify(merged.inputParams),
    timestamp: merged.timestamp,
    status: 'saved',
    projectId: parseInt(merged.projectId),
    projectName: merged.projectName.toString(),
    region: merged.region,
    startTime: merged.startTime,
    endTime: merged.endTime,
    queryName: merged.queryName,
    isRecurring: !!merged.isRecurring,
    recurring: merged.recurring,
    ...(payload.newReport ? { createdAt: new Date(), updatedAt: new Date() } : { updatedAt: new Date() }),
  };

  const reportResponse = payload.newReport
    ? await saveToDb(model, dbData)
    : await updateInDb(model, { id: payload.id }, dbData);

  console.log('[LIB][REPORTS][saveHSBCReport] Put result in db:', reportResponse);

  const sqsQueueVar = `AWS_SQS_HSBC_REPORT_${payload.region.toUpperCase()}`
  const sqsQueue = process.env[sqsQueueVar]

  if (!sqsQueue) {
    throw new Error(`Missing env variable: ${sqsQueueVar}`);
  }

  const sqsRes = await sendToSqs(sqsQueue, merged, payload.awsRegionVar);

  console.log('[LIB][REPORTS][saveHSBCReport] SQS Response:', sqsRes);

  return reportResponse;
}
