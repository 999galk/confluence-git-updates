import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization');

  if (!token) {
    return NextResponse.json({ error: 'Missing Authorization header' }, { status: 401 });
  }

  const host = process.env.NEXT_PUBLIC_CS_WEBAPI || 'https://webapi.csq.io';
  const headers = {
    Authorization: token,
    Accept: 'application/json',
  };

  try {
    const meRes = await fetch(`${host}/v1/me`, { headers });
    const meJson = await meRes.json();
    const user = meJson.payload;

    if (!user?.id) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let projects = [];
    let role = 'USER';

    if (user.type === 'employee') {
      role = 'EMPLOYEE';
      const res = await fetch(`${host}/v1/me/projects`, { headers });
      const json = await res.json();
      projects = json.payload;
    } else {
      const res = await fetch(`${host}/v2/users/${user.id}/projects`, { headers });
      const json = await res.json();
      projects = json.payload.map((p: any) => ({
        id: p.id,
        accountId: p.accountId,
        name: p.name,
        status: p.status,
        exportToDatamart: p.exportToDatamart,
      }));
    }

    const accounts = projects.map((p: any) => p.accountId);

    const payload = {
      user: {
        id: user.id,
        email: user.email,
        jobTitle: user.jobTitle,
        position: user.position,
        firstname: user.firstName,
        lastname: user.lastName,
        username: user.email,
        roles: [role],
        accessCustomers: user.accounts,
        gdprVersion: user.gdprVersion,
        locale: user.locale,
        timezoneId: user.timezone,
        type: user.type,
        consoleAdmin: user.consoleAdmin,
      },
      projects,
      accounts,
    };

    return NextResponse.json({ success: true, payload });
  } catch (err) {
    return NextResponse.json(
      { error: 'Server error', details: String(err) },
      { status: 500 }
    );
  }
}
