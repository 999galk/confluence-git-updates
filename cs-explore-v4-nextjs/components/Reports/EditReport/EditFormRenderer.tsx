// EditFormRenderer.tsx
import EditFormRendererClient from './EditFormRendererClient';

export default function EditFormRenderer({
  app,
  id,
  initialValues,
  session,
  editMode,
}: {
  app: string;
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
      editMode={editMode}
      session={session}
    />
  );
}
