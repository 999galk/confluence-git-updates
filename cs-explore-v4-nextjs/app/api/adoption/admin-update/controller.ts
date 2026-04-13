import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { db } from '@/lib/db/db-adoption';
import { NextResponse } from 'next/server';
import { lightweightAuth } from '@/lib/auth/lightweightAuth';

export async function updateAdminStatus(id: string, checked: boolean) {
  const req = await getRequestFromHeaders();
  await lightweightAuth(req);
  const [consoleId, salesforceId] = id.split(',');
  const approved = checked;

  await db.adoptionDashboardStatus.updateMany({
    where: {
      console_account_id: consoleId.trim(),
      salesforce_account_id: salesforceId.trim(),
    },
    data: { approved },
  });

  return new NextResponse('ok', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
    },
  });
}
