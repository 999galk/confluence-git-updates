import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';

import DhiDashboardClient from '@/components/Dhi/DhiDashboardClient';
import OverviewSection from '@/components/Dhi/OverviewSection';
import IntroductionSection from '@/components/Dhi/IntroductionSection';
import FlawlessSection from '@/components/Dhi/FlawlessSection';
import EmpoweredSection from '@/components/Dhi/EmpoweredSection';
import EngagedSection from '@/components/Dhi/EngagedSection';
import StickySection from '@/components/Dhi/StickySection';
import IntuitiveSection from '@/components/Dhi/IntuitiveSection';

export default async function DashboardPage() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);

  return (
    <DhiDashboardClient>
      <div id="introduction" className="tab-pane"><IntroductionSection /></div>
      <div id="overview" className="tab-pane hidden"><OverviewSection /></div>
      <div id="flawless-detail" className="tab-pane hidden"><FlawlessSection /></div>
      <div id="engaged-detail" className="tab-pane hidden"><EngagedSection /></div>
      <div id="intuitive-detail" className="tab-pane hidden"><IntuitiveSection /></div>
      <div id="sticky-detail" className="tab-pane hidden"><StickySection /></div>
      <div id="empowered-detail" className="tab-pane hidden"><EmpoweredSection /></div>
    </DhiDashboardClient>
  );
}
