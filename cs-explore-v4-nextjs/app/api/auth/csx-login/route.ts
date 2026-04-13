import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const payload = await req.json();

  const baseUrl = req.nextUrl.origin;

  const res = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload: JSON.stringify(payload) }),
    credentials: 'include',
  });

  if (!res.ok) {
    return NextResponse.json({ error: 'Failed login' }, { status: 401 });
  }

  return NextResponse.redirect('/');
}
