import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { db } from '@/lib/db/db-adoption';
import { compressString } from '@/lib/compression/server';
import { NextRequest, NextResponse } from 'next/server';
import { lightweightAuth } from '@/lib/auth/lightweightAuth';

export async function POST(req: NextRequest) {
  const request = await getRequestFromHeaders();
  await lightweightAuth(request);

  try {
    const { id } = await req.json();

    if (!id || isNaN(Number(id))) {
      return NextResponse.json({ error: 'Invalid account ID.' }, { status: 400 });
    }

    const data = await db.adoptionUserUsage.findMany({
      where: { console_account_id: id },
      select: {
        session_id: true,
        session_date: true,
        module_name: true,
        project_name: true,
        gainsight_company_tier: true,
        product_line: true,
        is_test: true,
        is_demo: true,
        user_type: true,
        account_region: true,
        email: true,
        user_id: true,
      },
    });

    const userIds = [...new Set(data.map((d) => d.user_id))];

    const info = await db.adoptionUserInfo.findMany({
      where: { user_id: { in: userIds } },
    });

    const merged = data.map((row) => ({
      ...row,
      ...info.find((i) => i.user_id === row.user_id),
    }));

    const compressed = compressString(JSON.stringify(merged));

    return new NextResponse(compressed, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  } catch (error) {
    console.error('Error in adoption POST:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
