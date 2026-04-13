import { NextRequest, NextResponse } from 'next/server';
import querystring from 'node:querystring';
import { getParameter } from '@/lib/aws/getParameter';

export async function GET(req: NextRequest) {
  try {
    console.log('[PROSERVE][IMPLEMENTATION FORMS][PROJECT DELIVERABLE][GET WORKSPACES]');

    const KANTATA_API = 'https://api.mavenlink.com/api/v1/workspaces';
    const TOKEN = await getParameter('/csexplore/kantata/token', true);

    const queryParams = req.nextUrl.searchParams;
    const fullUrl =
      KANTATA_API + '?' + querystring.stringify(Object.fromEntries(queryParams));

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        Authorization: TOKEN,
      },
    });

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[PROSERVE][IMPLEMENTATION FORMS][PROJECT DELIVERABLE][GET WORKSPACES] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Kantata projects' },
      { status: 500 }
    );
  }
}
