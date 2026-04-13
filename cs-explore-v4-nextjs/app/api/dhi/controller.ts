import axios from 'axios';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import { db } from '@/lib/db/db';
import { getParameter } from '@/lib/aws/getParameter';
import { NextResponse } from 'next/server';

interface ControllerInput {
  queryCustomerId?: number;
}

export async function getDhiData({ queryCustomerId }: ControllerInput) {
  try {
    const environment = process.env.NODE_ENV === 'production' ? 'prod' : 'dev';
    const req = await getRequestFromHeaders();
    const session = await cachedSession(req);

    const endpoints = {
      dailyScore: `https://dhi-api-${environment}.beta.contentsquare.com/daily-score`,
      industryAverage: `https://dhi-api-${environment}.beta.contentsquare.com/industry-average`,
      scoreProject: `https://dhi-api-${environment}.beta.contentsquare.com/score-project`,
      scoreProjectAverage: `https://dhi-api-${environment}.beta.contentsquare.com/score-project-average`,
      login: `https://dhi-api-${environment}.beta.contentsquare.com/login`,
    };

    const [username, password] = await Promise.all([
      getParameter(`/dhi-api/${environment}/eu/username`),
      getParameter(`/dhi-api/${environment}/eu/password`),
    ]);

    const { data } = await axios.post(endpoints.login, { username, password });
    const token = data?.data?.token;

    const projects = await db.dhi_projects.findMany({
      where: { approved: true },
      orderBy: { customerName: 'asc' },
    });

    const sessionCustomerId = session.accounts?.[0];
    const userType = session.user?.type;
    let customerId = 0;

    if (userType === 'employee') {
      customerId = queryCustomerId ?? parseInt(projects.find((p) => p.customerId !== '0')?.customerId || '0');
    } else {
      if (typeof sessionCustomerId === 'number' && !isNaN(sessionCustomerId)) {
        customerId = sessionCustomerId;
        if (queryCustomerId && queryCustomerId !== sessionCustomerId) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
      } else {
        return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
      }
    }

    const authorizedProjectIds = session.projects.map((p) => p.id);
    const filteredProjects =
      userType === 'employee'
        ? projects.filter((p) => p.customerId !== '0')
        : projects.filter((p) => parseInt(p.customerId ?? '') === customerId);

    const responsePayload = {
      token,
      id: queryCustomerId,
      customerId,
      dailyScoreEndpoint: endpoints.dailyScore,
      industryAverageEndpoint: endpoints.industryAverage,
      scoreProjectEndpoint: endpoints.scoreProject,
      scoreProjectAverageEndpoint: endpoints.scoreProjectAverage,
      sessionInfoType: userType,
      authorizedProjectIds,
      projects: filteredProjects,
      redirectId: !queryCustomerId && userType !== 'employee' ? sessionCustomerId : null,
    };

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error('[API][DHI] controller error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
