// app/api/reports/[app]/status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { routeParams } from '@/lib/reports/routeParams';
import { db } from '@/lib/db/db';
 
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> } 
) {
  const { app } = await context.params;
  const body = await req.json();
  const { list } = body;
  
  console.log('[API][AdminPages][GET STATUS] app:', app);

  const config = routeParams[app];
  if (!config) {
    return NextResponse.json({ error: 'Invalid app' }, { status: 400 });
  }

  const selectFields: any = {
    reportId: true,
    status: true,
  };

  try {
    const reports = await (db as any)[config.model].findMany({
      where: {
        reportId: { in: list },
      },
      select: selectFields,
    });

    const result = reports.map((r: any) => {
      let errorMessage = 'Processing Error';

      if (r.status === 'failed' && r.payload) {
        try {
          const parsed = typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload;
          if (parsed?.message) errorMessage = parsed.message;
        } catch {
          // fallback remains
        }
      }

      return {
        reportId: r.reportId,
        status: r.status,
        errorMessage,
      };
    });

    return NextResponse.json({ list: result });
  } catch (err) {
    console.error('[API][AdminPages][GET STATUS][ERROR]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
