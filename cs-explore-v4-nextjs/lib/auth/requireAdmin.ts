// lib/auth/requireAdmin.ts
import { redirect } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from './cachedSession';

const adminUsernames = (process.env.CS_ADMIN_USERNAMES || '')
  .split(',')
  .map((s) => s.trim().toLowerCase());

export async function requireAdmin() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);

  const username = session.user?.email?.toLowerCase();

  if (username && adminUsernames.includes(username)) {
    return session;
  }

  redirect('/403');
}
