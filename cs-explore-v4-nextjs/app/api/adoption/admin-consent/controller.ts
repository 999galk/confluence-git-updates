import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { db } from '@/lib/db/db-adoption';
import { NextResponse } from 'next/server';
import { lightweightAuth } from '@/lib/auth/lightweightAuth';

export async function updateConsentStatus(id: string) {
  const req = await getRequestFromHeaders();
  await lightweightAuth(req);
  const [consoleId, salesforceId] = id.split(',');

  if (!consoleId || !salesforceId) {
    return new NextResponse('false', {
      status: 400,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }

  try {
    await db.adoptionDashboardStatus.updateMany({
      where: {
        console_account_id: consoleId.trim(),
        salesforce_account_id: salesforceId.trim(),
      },
      data: {
        privacy_consent: true,
        privacy_consent_at: new Date(),
      },
    });

    return new NextResponse('true', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  } catch (error) {
    console.error('Error updating consent status:', error);
    return new NextResponse('false', {
      status: 500,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }
}
