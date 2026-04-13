import { headers } from 'next/headers';
import { getToken } from 'next-auth/jwt';
import { NextRequest } from 'next/server';

export async function getSessionIdFromCookie() {
  const headersList = headers() as unknown as Headers; // 👈 fix TS type issue
  const cookieHeader = headersList.get('cookie') || '';

  const nextRequest = new NextRequest('http://localhost', {
    headers: {
      cookie: cookieHeader,
    },
  });

  const token = await getToken({
    req: nextRequest,
    secret: process.env.NEXTAUTH_SECRET,
  });

  return token?.session_id ?? null;
}
