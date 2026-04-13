// app/api/reports/[app]/get-channel-deliverables/route.ts
import { db } from '@/lib/db/db';
import { NextRequest, NextResponse } from 'next/server';
import { routeParams } from '@/lib/reports/routeParams';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string }> }
) {
  try {
    const website = req.nextUrl.searchParams.get('website');
    const { app } = await context.params;

    const config = routeParams[app];
    if (!config) {
      return NextResponse.json({ error: 'Invalid app' }, { status: 400 });
    }

    const result = await db.csx_static_data.findFirst({ where: { key: 'thg' } });
    let channelDeliverables: any[] = [];

    if (result && result.value) {
      const jsonString = Buffer.from(result.value).toString('utf8');
      const staticData = JSON.parse(jsonString);

      channelDeliverables = (staticData.channel_deliverable || []).map((item: any) => ({
        value: item.key,
        label: item.channel,
        deliverables: (item.deliverable || []).map((d: any) => ({
          value: d.name,
          label: d.name,
        })),
      }));
    }

    return NextResponse.json({ options: channelDeliverables }, { status: 200 });
  } catch (err) {
    console.error('[get-channel-deliverables] error:', err);
    return NextResponse.json({ error: 'Failed to load channel/deliverables' }, { status: 500 });
  }
}
