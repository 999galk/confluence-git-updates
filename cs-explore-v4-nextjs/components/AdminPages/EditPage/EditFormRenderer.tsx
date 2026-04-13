// components/AdminPages/EditPage/EditFormRenderer.tsx

import EditFormRendererClient from './EditFormRendererClient';

type AppKey = 'email-templates' | 'kantata-missions' | 'kantata-missions-categories';

export default function EditFormRenderer({
  app,
  id,
  initialValues,
  session,
  editMode,
}: {
  app: AppKey;
  id: string;
  initialValues: any;
  session: any;
  editMode: boolean;
}) {
  return (
    <EditFormRendererClient
      app={app}
      id={id}
      initialValues={initialValues}
      session={session}
      editMode={editMode}
    />
  );
}
