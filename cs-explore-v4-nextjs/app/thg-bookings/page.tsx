// app/thg-bookings/page.tsx

export const dynamic = 'force-dynamic';

import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import { db } from '@/lib/db/db';
import THGBookingDashboardPage from '@/components/THG/THGBookingDashboardPage';
import { routeParams } from '@/lib/reports/routeParams';
import { NextResponse } from 'next/server';

export default async function THGServerPage() {
  try {
    const req = await getRequestFromHeaders();
    const session = await cachedSession(req);
    if (!session) return null;

    console.time('[API REPORTS] parse search params');
    const app = "thg-bookings"
    if (!app) {
      return NextResponse.json({ error: 'Missing app parameter' }, { status: 400 });
    }

    const params = routeParams[app];
    const columns = params.action.dashboard.columns;

    const campaigns = await db.thg_campaigns.findMany({
      where: { status: { notIn: ['archived'] } },
      orderBy: { id: 'desc' },
    });

    const staticRecord = await db.csx_static_data.findFirst({ where: { key: 'thg' } });

    let staticData = null;
    if (staticRecord?.value) {
      try {
        staticData = JSON.parse(Buffer.from(staticRecord.value).toString('utf8'));
      } catch (err) {
        console.error('Failed to parse staticData JSON:', err);
      }
    }

    return <THGBookingDashboardPage campaigns={campaigns} staticData={staticData} columns={columns} />;
  } catch (error) {
    console.error('[API THG Bookings ERROR]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
