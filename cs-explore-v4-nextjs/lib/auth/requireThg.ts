import { redirect } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from './cachedSession';

const THG_ACCOUNT_ID = 52448;

export async function requireThg() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);
  const { accounts = [], user } = session;

  const isThgAccount = accounts.includes(THG_ACCOUNT_ID);
  const isEmployee = user?.type === 'employee' && user?.roles?.includes('EMPLOYEE');

  if (isThgAccount || isEmployee) {
    return session;
  }

  redirect('/login');
}
