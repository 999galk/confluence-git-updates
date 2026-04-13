import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest } from 'next/server';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id } = await context.params;
    console.log('[API][REPORTS][GetQueries] Getting queries for app:', app, 'id:', id);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    let result = [];

    if (app === 'csm-reports') {
      result = await (db as any).da_reports_query.findMany({
        where: {
          active: { notIn: ['0'] },
        },
        orderBy: {
          id: 'desc',
        },
      });
    } else if (app === 'hsbc-report') {
      result = await (db as any).clients_reports_query.findMany({
        where: {
          active: { notIn: ['0'] },
        },
        orderBy: {
          id: 'desc',
        },
      });
    } else {
      return Response.json({ error: `No query config for app: ${app}` }, { status: 400 });
    }

    const options = result.map((q: any) => ({
      value: q.id,
      label: q.name || `Query ${q.id}`,
      imageLocation: q.imageLocation || null,
    }));

    return new Response(JSON.stringify({ options }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error(`Error loading queries:`, err);
    return Response.json({ error: 'Failed to load queries' }, { status: 500 });
  }
}
