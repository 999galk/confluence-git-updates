//cs-explore-v4-nextjs/app/reports/[app]/edit/[id]/page.tsx

import { notFound } from 'next/navigation';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import SubNav from '@/components/SubNav';
import EditFormRenderer from '@/components/Reports/EditReport/EditFormRenderer';
import { reportFormFields } from '@/lib/reports/reportFormFields';
import { routeParams } from '@/lib/reports/routeParams';

// @ts-ignore – suppress incorrect PageProps type inference for Next.js dynamic route
export default async function EditReportPage({ params }: any) {
  const { app, id } = params;

  const appKey = app as keyof typeof reportFormFields;
  const fields = reportFormFields[appKey];
  const isEditMode = id !== 'new';

  const config = routeParams[app];
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);
  const activeProjects = session?.projects?.filter((p: any) => p.status === 1) || [];

  let formData = {};
  if (isEditMode) {
    const res = await fetch(`${process.env.NEXTAUTH_URL}/api/reports/${app}/get-report-config/${id}`, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    if (!res.ok) return notFound();
    const json = await res.json();
    formData = json.data;
  }

  return (
    <div className="app">
      <div className="app-container">
        <SubNav app={app} mode="new" />
        <EditFormRenderer
          app={appKey}
          id={id}
          initialValues={formData}
          editMode={isEditMode}
          session={{ ...session, activeProjects }}
        />
      </div>
    </div>
  );
}
