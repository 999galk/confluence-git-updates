import { notFound } from 'next/navigation';
import EditFormRenderer from '@/components/AdminPages/EditPage/EditFormRenderer';
import { reportFormFields } from '@/lib/adminPages/reportFormFields';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import SubNav from '@/components/SubNav';
import { routeParams } from '@/lib/reports/routeParams';

interface EditReportPageProps {
  params: {
    app: string;
    id: string;
  };
}

const EditReportPage = async function ({ params }: EditReportPageProps) {
  const { app, id } = params;
  const appKey = app as keyof typeof reportFormFields;
  const fields = reportFormFields[appKey];
  const isEditMode = id !== 'new';

  let formData = {};
  if (isEditMode) {
    const res = await fetch(
      `${process.env.NEXTAUTH_URL}/api/admin-pages/${app}/get-report-config/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    if (!res.ok) return notFound();
    const json = await res.json();
    formData = json.data;
  }

  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);
  const config = routeParams[app];

  const action = config?.action?.new as {
    pageName?: string;
    actionType?: string;
    actionPath?: string;
  } | undefined;

  const meta = {
    app,
    mode: 'new',
    appName: config?.appName,
    appDashboardUrl: config?.appDashboardUrl,
    pageName: action?.pageName || '',
    actionType: action?.actionType || '',
    actionPath: action?.actionPath || '',
  };

  return (
    <div className="app">
      <div className="app-container">
        <SubNav app={meta.app} mode="new" />
        <EditFormRenderer
          app={appKey}
          id={id}
          initialValues={formData}
          session={session}
          editMode={isEditMode}
        />
      </div>
    </div>
  );
};

// @ts-ignore – suppress Next.js PageProps type inference error
export default EditReportPage as any;
