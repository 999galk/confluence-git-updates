export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import AdoptionAdminClient from './client';

export default async function AdoptionAdminPage() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);

  if (!session || !session.user) {
    console.warn('[AdoptionAdmin] No session/user found');
    notFound();
  }

  const isEmployee = session.user!.type === 'employee';
  if (!isEmployee) {
    console.warn(
      `[AdoptionAdmin] Access denied for user type=${session.user!.type}`
    );
    notFound();
  }

  return <AdoptionAdminClient />;
}
