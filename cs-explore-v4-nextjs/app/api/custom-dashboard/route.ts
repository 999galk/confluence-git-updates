// cs-explore-v4-nextjs/app/api/custom-dashboard/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import { db } from '@/lib/db/db';
import {
  QuickSightClient,
  GenerateEmbedUrlForRegisteredUserCommand
} from '@aws-sdk/client-quicksight';

export async function GET(req: NextRequest) {
  try {
    const request = await getRequestFromHeaders();
    const session = await cachedSession(request);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const id = searchParams.get('id');

    const isEmployee = session.user.type === 'employee';

    let dashboards = await db.custom_dashboards.findMany({
      orderBy: isEmployee ? { customerName: 'asc' } : undefined,
      where: isEmployee
        ? {}
        : {
          projectId: {
            in: session.projects.map((p) => String(p.id)), // ✅ Convert numbers to strings
          },
        },
    });

    if (!dashboards.length) {
      return NextResponse.json({ error: 'No dashboards available' }, { status: 404 });
    }

    const activeDashboard = id
      ? dashboards.find((d) => d.dashboardId === id)
      : dashboards[0];

    if (!activeDashboard) {
      return NextResponse.json({ error: 'Dashboard not found' }, { status: 404 });
    }

    if (!activeDashboard.region || !activeDashboard.dashboardId || !activeDashboard.userArn) {
      return NextResponse.json({ error: 'Missing required dashboard fields' }, { status: 400 });
    }

    // Save activity
    await db.activity.create({
      data: {
        interface: isEmployee ? 'cdash' : 'cd',
        initiator: session.user.email,
        message: `<a href="/custom-dashboard/${activeDashboard.dashboardId}">${activeDashboard.customerName}</a> accessed by ${session.user.type}`,
      },
    });

    const quicksightClient = new QuickSightClient({
      region: 'eu-west-1'
    });

    const command = new GenerateEmbedUrlForRegisteredUserCommand({
      AwsAccountId: '162030959062',
      ExperienceConfiguration: {
        Dashboard: {
          InitialDashboardId: activeDashboard.dashboardId
        }
      },
      UserArn: activeDashboard.userArn,
      SessionLifetimeInMinutes: 60
    });

    const response = await quicksightClient.send(command);

    return NextResponse.json({
      embedUrl: response.EmbedUrl,
      activeDashboard,
      dashboards,
    });
  } catch (error) {
    console.error('Failed to get embed URL', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
