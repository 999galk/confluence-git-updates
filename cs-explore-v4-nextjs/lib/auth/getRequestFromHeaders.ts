// lib/auth/getRequestFromHeaders.ts
import { headers } from 'next/headers';

export async function getRequestFromHeaders(): Promise<Request> {
  const headersList = await headers();
  const cookieHeader = headersList.get('cookie') || '';

  return new Request('http://localhost', {
    headers: {
      cookie: cookieHeader,
    },
  });
}
