type Config = {
  projectId?: string;
  projectIds?: string[];
  environment: string;
  region: string;
  storageLocation: string;
  sqlQuery?: string;
  sqlQueries?: string[];
  startTime: string;
  endTime: string;
  application: string;
  reportId: string;
  showOnlyResultsWithReplay?: string;
  PageScoreThreshold?: string;
  SendDetailedReport?: boolean;
  Filters?: string;
  deviceId?: string;
};

type BuildReportParamsInput = {
  config: Config;
  limit: number;
  s3ReportsFolder: string;
  ReportName: string;
  sendSES: boolean;
};

export function buildReportParams({
  config,
  limit,
  s3ReportsFolder,
  ReportName,
  sendSES,
}: BuildReportParamsInput) {
  
  const {
    projectId,
    projectIds,
    sqlQuery,
    sqlQueries,
    environment,
    region,
    storageLocation,
    startTime,
    endTime,
    application,
    reportId,
    showOnlyResultsWithReplay,
    PageScoreThreshold,
    SendDetailedReport,
    Filters,
    deviceId,
  } = config;

  const resolvedProjectId = projectId ?? projectIds?.join(',') ?? '';
  const resolvedSqlQuery = sqlQuery ?? sqlQueries?.[0] ?? '';

  const params = {
    projectId: resolvedProjectId,
    environment,
    region,
    storageLocation,
    sqlQuery: resolvedSqlQuery,
    startTime,
    endTime,
    application,
    reportId,
    limit,
    s3ReportsFolder,
    s3BucketName: `cs-explore-backend-report-bucket-${region}-${environment}`,
    ReportName,
    sendSES,
    showOnlyResultsWithReplay: showOnlyResultsWithReplay ?? '',
    PageScoreThreshold: PageScoreThreshold ?? '',
    SendDetailedReport: SendDetailedReport ?? '',
    Filters: Filters ?? '',
    deviceId: deviceId ?? '',
  };

  console.log('[LIB][AWS][BUILD SQS PARAMS] params:', params);

  return params;
}
