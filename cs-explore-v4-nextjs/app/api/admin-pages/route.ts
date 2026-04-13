// /app/api/admin-pages/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { SESClient, ListTemplatesCommand } from '@aws-sdk/client-ses';

export async function GET(
  req: NextRequest
) {
  try {
    const request = await getRequestFromHeaders();
    const session = await cachedSession(request);

    if (!session || !session.user || !session.projects) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const app = req.nextUrl.searchParams.get('app');
    if (!app) {
      return NextResponse.json({ error: 'Missing app parameter' }, { status: 400 });
    }

    const params = routeParams[app];
    const model = params.model.toLowerCase();
    const appName = params.appName;
    const appDashboardUrl = params.appDashboardUrl;
    const columns = params.action.dashboard.columns;
    const pageName = params.action.dashboard.pageName;
    const multiPageApp = params.multiPageApp;
    const actionType = params.action.dashboard.actionType;
    const actionPath = params.action.dashboard.actionPath;
    let reports;

    console.log('[API][AdminPages] Going to get dashboard data for app:', app);

    if (model === 'ses') {
      try {
        const regions = ['us-east-1', 'eu-west-1'];

        const results = await Promise.all(
          regions.map(async (region) => {
            const ses = new SESClient({ region });
            const command = new ListTemplatesCommand({ MaxItems: 99 });
            const data = await ses.send(command);
            const templates = data.TemplatesMetadata || [];
            return templates.map((template) => ({
              ...template,
              region,
            }));
          })
        );

        // Flatten and remove duplicates by template name, keeping the first region it was found in
        const merged = results.flat();
        const seen = new Set();
        reports = merged.filter((template) => {
          if (!template?.Name || seen.has(template.Name)) return false;
          seen.add(template.Name);
          return true;
        });
      } catch (err) {
        console.error('[API][AdminPages][SES ListTemplates Error]', err);
        return NextResponse.json({ error: 'Failed to list SES templates' }, { status: 500 });
      }
    } else {
      reports = await (db as any)[model].findMany();

      reports.sort((a: any, b: any) => {
        const dateA = a.updatedAt || a.createdAt;
        const dateB = b.updatedAt || b.createdAt;
        return new Date(dateA).getTime() - new Date(dateB).getTime();
      });
    }


    return NextResponse.json({
      reports,
      appName,
      appDashboardUrl,
      columns,
      pageName,
      multiPageApp,
      actionType,
      actionPath,
    });
  } catch (error) {
    console.error('[API][AdminPages][API ADMIN PAGE ERROR]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
} 
