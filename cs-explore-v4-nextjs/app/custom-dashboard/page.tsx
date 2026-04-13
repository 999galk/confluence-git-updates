// app/custom-dashboard/page.tsx
'use client';

export const dynamic = 'force-dynamic';

import { Suspense } from 'react';
import DynamicDashboardPage from '@/components/CustomDashboard/DynamicDashboardPage';

export default function CustomDashboardPage() {
  return (
    <Suspense fallback={<div />}>
      <DynamicDashboardPage />
    </Suspense>
  );
}
