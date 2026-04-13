import { NextResponse, NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function lightweightAuth(input: Request | NextRequest) {
  const req = input instanceof NextRequest
    ? input
    : new NextRequest((input as Request).url || 'http://local', {
        headers: (input as Request).headers,
        method: (input as Request).method,
      });

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    throw new NextResponse(JSON.stringify({ success: false, message: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return token;
}
