import { updateAdminStatus } from './controller';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const { id, checked } = await request.json();
  return updateAdminStatus(id, checked);
}
