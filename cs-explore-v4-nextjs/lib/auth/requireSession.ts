import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import { redirect } from 'next/navigation';
import getMockSession from '@/lib/mockSessionData';

export async function requireSession() {
  if (
    process.env.NODE_ENV === 'development' &&
    process.env.USE_MOCK_SESSION === 'true'
  ) {
    console.log('[requireSession] Using mock session (override)');
    return getMockSession();
  }

  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  return session;
}
