import { NextRequest, NextResponse } from 'next/server';
import { routeParams } from '@/lib/reports/routeParams';

export async function GET(req: NextRequest) {
  try {
    const pathname = req.nextUrl.pathname; // e.g. /api/reports/someApp/results
    const match = pathname.match(/\/reports\/([^/]+)\/results/);
    const app = match?.[1];

    if (!app) {
      return NextResponse.json({ error: 'Missing app parameter' }, { status: 400 });
    }

    const searchParams = req.nextUrl.searchParams;
    const reportId = searchParams.get('id');

    if (!reportId) {
      return NextResponse.json({ error: 'Missing report ID' }, { status: 400 });
    }

    const config = routeParams[app];
    if (!config) {
      return NextResponse.json({ error: 'Invalid app' }, { status: 400 });
    }

    // Placeholder for download logic
    return NextResponse.json({
      message: `Fetch results for ${reportId} in app ${app}`,
    });
  } catch (error) {
    console.error('[RESULTS API ERROR]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
