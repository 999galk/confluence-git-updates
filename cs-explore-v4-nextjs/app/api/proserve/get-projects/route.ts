// app/api/proserve/get-projects/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { routeParams } from '@/lib/reports/routeParams';
import { getParameter } from '@/lib/aws/getParameter';

console.log('[PROSERV][GET-PROJECTS]');
const KANTATA_API = 'https://api.mavenlink.com/api/v1/workspaces';
// const TOKEN = process.env.KANTATA_TOKEN || ''; // Ensure this is set in .env.local
const TOKEN = await getParameter('/csexplore/kantata/token', true);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const term = searchParams.get('term');
    const id = searchParams.get('id');

    const headers = {
      Authorization: TOKEN,
    };

    if (term) {
      const nodeEnv = process.env.NEXT_PUBLIC_ENV as string;
      const custom_choice_value =
        nodeEnv === 'development' || nodeEnv === 'staging'
          ? ''
          : '898826:4499417';

      const query = new URLSearchParams({
        archived: 'false',
        order: 'start_date:asc',
        by_custom_choice_value: custom_choice_value,
        matching: term,
      });

      const response = await fetch(`${KANTATA_API}?${query.toString()}`, {
        method: 'GET',
        headers,
      });
      const data = await response.json();

      const statusList = [300, 403, 405, 420, 423, 425, 440, 515, 505];
      const results = Object.values(data.workspaces || {})
        .filter((ws: any) => statusList.includes(ws.status?.key))
        .map((ws: any) => ({ id: ws.id, text: ws.title }));

      return NextResponse.json({ results });
    }

    if (id) {
      const query = new URLSearchParams({
        include: 'custom_field_values',
        only: id,
      });

      const response = await fetch(`${KANTATA_API}?${query.toString()}`, {
        method: 'GET',
        headers,
      });
      const data = await response.json();

      return NextResponse.json(data);
    }

    return NextResponse.json({ error: 'Missing term or id' }, { status: 400 });
  } catch (err) {
    console.error('[PROSERV][GET PROJECTS ERROR]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
