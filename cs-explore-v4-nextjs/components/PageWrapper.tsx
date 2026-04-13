'use client';

import { useEffect, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import SubNav from './SubNav';
import Loader from './Loader';
import { routeParams } from '@/lib/reports/routeParams';

export default function PageWrapper({ children }: { children: (meta: any) => React.ReactNode }) {
  const rawParams = useParams();
  const pathname = usePathname();
  const match = pathname.match(/^\/(reports|admin-pages|proserve)/);
  const appType = match ? match[1] : null;

  const app =
    typeof rawParams.app === 'string'
      ? rawParams.app
      : Array.isArray(rawParams.app)
        ? rawParams.app[0]
        : pathname.split('/').filter(Boolean).pop();

  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const mode: 'dashboard' | 'view' | 'new' =
    pathname.includes('/view-report/') ? 'view' :
      pathname.includes('/edit/') ? 'new' :
        'dashboard';

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        if (typeof app !== 'string' || !(app in routeParams)) {
          console.error('Invalid app:', app);
          setLoading(false);
          return;
        }

        const config = routeParams[app as keyof typeof routeParams];
        const actions = config.action[mode];

        setMeta({
          app,
          mode,
          appName: config.appName,
          appDashboardUrl: config.appDashboardUrl,
          pageName: actions.pageName,
          actionType: actions.actionType,
          actionPath: 'actionPath' in actions ? actions.actionPath : '',
        });
      } catch (err) {
        console.error('Failed to fetch app metadata:', err);
      } finally {
        setLoading(false);
      }
    };

    if (app) fetchMeta();
  }, [app, mode]);

  if (loading) return <Loader show={true} />;

  return (
    <div className="app">
      <div className="app-container">
        {meta && (
          <>
            <SubNav app={meta.app} mode={meta.mode} />
            {children(meta)}
          </>
        )}
      </div>
    </div>
  );
}
