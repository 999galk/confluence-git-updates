import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { db } from '@/lib/db/db-adoption';
import { compressString } from '@/lib/compression/server';
import { NextResponse } from 'next/server';
import { lightweightAuth } from '@/lib/auth/lightweightAuth';

export async function getAdminData() {
  const req = await getRequestFromHeaders();
  await lightweightAuth(req);

  const records = await db.$queryRaw<
    Array<{
      console_account_id: string;
      console_account_name: string;
      salesforce_account_id: string;
      approved: boolean;
    }>
  >`SELECT console_account_id,
        TRIM(console_account_name) AS console_account_name,
        salesforce_account_id,
        approved
    FROM adoption_dashboard_status
    WHERE salesforce_account_id IS NOT NULL
    AND salesforce_account_id != ''
    AND salesforce_account_id != 'na'
    ORDER BY approved DESC`;

  const formatted = records.map((row) => [
    row.console_account_id,
    row.console_account_name?.trim(),
    row.salesforce_account_id,
    row.approved,
  ]);

  const payload = {
    columns: [
      'Console Account ID',
      'Console Account Name',
      'Salesforce Account ID',
      'Approved',
    ],
    data: formatted,
  };

  const compressed = compressString(JSON.stringify(payload));

  return new NextResponse(compressed, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
    },
  });
}
