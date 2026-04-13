import { updateConsentStatus } from './controller';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const { id } = await request.json();
  return updateConsentStatus(id);
}
