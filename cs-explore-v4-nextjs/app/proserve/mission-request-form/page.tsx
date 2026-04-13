//cs-explore-v4-nextjs/app/proserve/mission-request-form/page.tsx
import MissionRequestClient from '@/components/Proserve/MissionRequestClient';
import { cachedSession } from '@/lib/auth/cachedSession';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';

export default async function MissionRequestPage() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);

  // Pass only serializable bits to the client
  const clientSession = { user: { email: session?.user?.email ?? null } };

  return <MissionRequestClient session={clientSession} />;
}
