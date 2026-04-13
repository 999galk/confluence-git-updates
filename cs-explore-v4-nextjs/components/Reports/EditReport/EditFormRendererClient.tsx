// components/Reports/EditReport/EditFormRendererClient.tsx
'use client';

import { reportFieldConfigs } from '@/lib/reports/reportFieldConfigs';
import DynamicEditForm from './DynamicEditForm';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EditFormRendererClient({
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
  const router = useRouter();
  const schema = reportFieldConfigs[app as keyof typeof reportFieldConfigs];
  const decodedId = decodeURIComponent(id);

  const projects = session?.activeProjects || [];
  const email = session?.user?.email || null;
  const [queries, setQueries] = useState<{ value: string; label: string }[]>([]);


  useEffect(() => {
    const fetchQueries = async () => {
      try {
        const res = await fetch(`/api/reports/${app}/get-queries`);
        const json = await res.json();
        setQueries(json.options || []);
      } catch (err) {
        console.error('Failed to load queries:', err);
      }
    };

    if (['csm-reports', 'hsbc-report'].includes(app)) {
      fetchQueries();
    }
  }, [app]);

  if (!Array.isArray(schema)) {
    console.error('[EditFormRenderer] schema is not an array:', schema);
    return <div className="text-red-600 p-4">Invalid schema</div>;
  }

  if (!projects || !email) {
    return <div className="text-center p-8">Loading session...</div>;
  }

  const handleSubmit = async (formData: any) => {
    try {
      const formPayload = new FormData();
      for (const key in formData) {
        if (formData[key] !== undefined && formData[key] !== null) {
          if (key === 'channelDeliverables') {
            // ✅ Convert array of objects to JSON string
            formPayload.append(key, JSON.stringify(formData[key]));
          } else {
            formPayload.append(key, formData[key]);
          }
        }
      }

      const res = await fetch(`/api/reports/${app}/save-report`, {
        method: 'POST',
        body: formPayload,
      });

      const json = await res.json();

      if (!res.ok) {
        console.error(`[Save Report Error]`, json.error);
        alert(`Failed to save report: ${json.error}`);
      } else {
        app === 'thg-bookings'
          ? router.push(`/${app}`)
          : router.push(`/reports/${app}`);
      }
    } catch (err) {
      console.error('[handleSubmit error]', err);
      alert('Unexpected error occurred');
    }
  };


  const queryImagesMap = Object.fromEntries(
    queries
      .filter((q: any) => q.value && q.imageLocation)
      .map((q: any) => [q.value, q.imageLocation])
  );

  return (
    <div className="flex justify-center overflow-y-auto mb-20">
      <div className="w-full md:w-9/12">
        <DynamicEditForm
          app={app}
          schema={schema}
          initialValues={{
            ...initialValues,
            username: initialValues.username || email,
            channelDeliverables: initialValues.channel_deliverable || [], // 👈 map here
          }}
          onSubmit={handleSubmit}
          dynamicOptions={{ projects, queries }}
          editMode={editMode}
          reportId={editMode ? decodedId : undefined}
          queryImagesMap={queryImagesMap}
        />
      </div>
    </div>
  );
}
