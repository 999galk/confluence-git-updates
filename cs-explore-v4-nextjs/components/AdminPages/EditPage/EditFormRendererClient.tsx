// components/AdminPages/EditPage/EditFormRendererClient.tsx
'use client';

import { reportFieldConfigs } from '@/lib/adminPages/reportFieldConfigs';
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
  app: keyof typeof reportFieldConfigs;
  id: string;
  initialValues: any;
  session: any;
  editMode: boolean;
}) {
  const router = useRouter();
  const schema = reportFieldConfigs[app];
  const decodedId = decodeURIComponent(id);

  const projects = session?.projects || [];
  const email = session?.user?.email || null;

  const [productCategories, setProductCategories] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    const fetchProductCategories = async () => {
      try {
        const res = await fetch(`/api/admin-pages/${app}/get-product-categories`);
        const json = await res.json();
        setProductCategories(json.options || []);
      } catch (err) {
        console.error('Failed to load product categories:', err);
      }
    };

    if (['kantata-missions'].includes(app)) {
      fetchProductCategories();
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
        const value = formData[key];
        if (value !== undefined && value !== null) {
          if (typeof value === 'object') {
            formPayload.append(key, JSON.stringify(value));
          } else {
            formPayload.append(key, value);
          }
        }
      }

      const res = await fetch(`/api/admin-pages/${app}/save-report`, {
        method: 'POST',
        body: formPayload,
      });

      const json = await res.json();

      if (!res.ok) {
        console.error(`[Save Report Error]`, json.error);
        alert(`Failed to save report: ${json.error}`);
      } else {
        router.push(`/admin-pages/${app}`);
      }
    } catch (err) {
      console.error('[handleSubmit error]', err);
      alert('Unexpected error occurred');
    }
  };

  return (
    <div className="flex justify-center overflow-y-auto mb-20">
      <div className="w-full md:w-7/12">
        <DynamicEditForm
          app={app}
          schema={schema}
          initialValues={{
            ...initialValues,
            username: initialValues.username || email,
            product:
              productCategories.find((p) => p.label === initialValues.product)?.value ||
              initialValues.product ||
              '',
          }}
          onSubmit={handleSubmit}
          dynamicOptions={{ projects, productCategories }}
          editMode={editMode}
          reportId={editMode ? decodedId : undefined}
        />
      </div>
    </div>
  );
}
