import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';

export async function GET(req: NextRequest) {
  console.time('[API REPORTS] total');

  try {
    console.time('[API REPORTS] requireSession');
    const request = await getRequestFromHeaders();
    const session = await cachedSession(request);
    console.timeEnd('[API REPORTS] requireSession');

    if (!session || !session.user || !session.projects) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.time('[API REPORTS] parse search params');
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
    // const limit = Number(req.nextUrl.searchParams.get('limit')) || 50;
    console.timeEnd('[API REPORTS] parse search params');

    console.time('[API REPORTS] db query');
    let savedReports = await (db as any)[model].findMany({
      where: {
        ...(app !== 'ps-docs' ? { username: session.user.username } : {}),
        status: { notIn: ['archived'] },
      },
      orderBy: { id: 'desc' },
      include: appName === 'CSM Reports' ? { query: true } : undefined,
    });

    console.timeEnd('[API REPORTS] db query');

    console.time('[API REPORTS] enrich with project names');
    const projects = session.projects.filter((p: any) => p.status === 1);
    let reports = savedReports.map((report: any) => {
      const projectInfo = projects.find((p: any) => p.id === report.projectId);
      if (projectInfo) report.projectName = projectInfo.name;
      return report;
    });
    console.timeEnd('[API REPORTS] enrich with project names');

    console.time('[API REPORTS] post-process report types');
    if (appName === 'Revenue Opportunity') {
      reports = reports.map((r: any) => {
        const config = JSON.parse(r.config);
        return {
          ...r,
          mappingName: config.mappingName,
          pageName: config.pageName,
          goalName: config.goalName,
          startDate: config.startDate,
          endDate: config.endDate,
          projectName: config.projectName,
        };
      });
    } else if (appName === 'CSM Reports') {
      reports = reports.map((r: any) => ({
        ...r,
        queryName: r.query?.name || '',
      }));
    } else if (appName === 'Out Of Stock Report') {
      reports = reports.map((r: any) => ({
        ...r,
        queryName: 'Out of stock products',
      }));
    }
    console.timeEnd('[API REPORTS] post-process report types');

    // Lightweight session context for frontend
    const sessionInfo = {
      user: {
        email: session.user.email,
        username: session.user.username,
      },
      projects: projects.map(p => ({ id: p.id, name: p.name })),
    };

    console.timeEnd('[API REPORTS] total');

    return NextResponse.json({
      reports,
      appName,
      appDashboardUrl,
      columns,
      pageName,
      multiPageApp,
      actionType,
      actionPath,
      session: sessionInfo,
    });
  } catch (error) {
    console.error('[API REPORTS ERROR]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
