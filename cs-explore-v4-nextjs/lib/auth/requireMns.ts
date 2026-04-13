import { redirect } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from './cachedSession';

const MNS_ACCOUNT_ID = 21912;

export async function requireMns() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);
  const { accounts = [], user } = session;

  const isMnsAccount = accounts.includes(MNS_ACCOUNT_ID);
  const isEmployee = user?.type === 'employee' && user?.roles?.includes('EMPLOYEE');

  if (isMnsAccount || isEmployee) {
    return session;
  }

  redirect('/login');
}
