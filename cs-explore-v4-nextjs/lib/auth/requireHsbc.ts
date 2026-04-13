import { redirect } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from './cachedSession';

const HSBC_ACCOUNT_ID = 20978;

export async function requireHsbc() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);
  const { accounts = [], user } = session;

  const isHsbcAccount = accounts.includes(HSBC_ACCOUNT_ID);
  const isEmployee = user?.type === 'employee' && user?.roles?.includes('EMPLOYEE');

  if (isHsbcAccount || isEmployee) {
    return session;
  }

  redirect('/login');
}
