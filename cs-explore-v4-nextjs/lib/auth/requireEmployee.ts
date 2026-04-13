import { redirect } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from './cachedSession';

export async function requireEmployee() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);

  const isEmployee =
    session.user?.type === 'employee' &&
    session.user?.roles?.includes('EMPLOYEE');

  if (!isEmployee) {
    redirect('/403');
  }

  return session;
}
