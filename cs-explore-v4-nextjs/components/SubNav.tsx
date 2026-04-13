'use client';

import Link from 'next/link';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { routeParams } from '@/lib/reports/routeParams';
import { useEffect, useState } from 'react';

export default function SubNav({
  app,
  mode = 'dashboard', // 'dashboard' | 'view' | 'new'
}: {
  app: string;
  mode?: 'dashboard' | 'view' | 'new';
}) {
  const config = routeParams[app];
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const match = pathname.match(/^\/(reports|admin-pages|proserve)/);
  const appType = app === 'thg-bookings' ? '' : (match ? `/${match[1]}` : '');

  const [dashboards, setDashboards] = useState<{ dashboardId: string; customerName: string }[]>([]);
  const selectedDashboardId = searchParams.get('id');

  useEffect(() => {
    if (app === 'custom-dashboard') {
      const fetchDashboards = async () => {
        const res = await fetch('/api/custom-dashboard');
        const data = await res.json();
        setDashboards(data.dashboards || []);
      };
      fetchDashboards();
    }
  }, [app]);

  if (!config) {
    return <div className="text-red-600">Invalid app: {app}</div>;
  }

  const { appName, appDashboardUrl, action, multiPageApp } = config;
  const current = action[mode];

  if (!current) {
    return <div className="text-red-600">Missing config for mode: {mode}</div>;
  }

  let actionPath: string | undefined = undefined;
  if ('actionPath' in current) {
    actionPath = current.actionPath;
  }
  if (current.actionType === 'Download' && mode === 'view') {
    const segments = pathname.split('/');
    const reportId = segments[segments.length - 1];
    actionPath = `/api/${appType}/${app}/download-report/${reportId}`;
  }

  return (
    <div className="app-header">
      <h1 className="app-header-title">{appName}</h1>

      <div className="flex flex-row flex-nowrap items-center gap-1 w-full mx-auto">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-4 h-[72px] px-4 rounded-l bg-[rgba(230,234,240,0.8)] flex-grow">
          <ol className="flex text-base font-inherit p-0 pt-2 mb-0">
            <li className="breadcrumb-item">
              {multiPageApp ? (
                <Link href={`${appType}${appDashboardUrl}`} className="cursor-pointer text-inherit no-underline">
                  {appName}
                </Link>
              ) : (
                appName
              )}
            </li>
            <span className="mx-1">/</span>
            <li className="breadcrumb-item">{current.pageName}</li>
          </ol>
        </div>

        {/* Action button */}
        {current.actionType && actionPath && (
          <div className="flex items-center gap-4 h-[72px] px-4 rounded-l bg-[rgba(230,234,240,0.8)]">
            <Link href={actionPath} id="ReportNavBtn" className="text-inherit no-underline">
              <button className="bg-blue-600 text-white py-2 px-4 rounded font-bold cursor-pointer">
                {current.actionType}
              </button>
            </Link>
          </div>
        )}

        {/* Special button for Kantata */}
        {appName === 'Kantata Missions' && (
          <div className="flex items-center gap-4 h-[72px] px-4 rounded-l bg-[rgba(230,234,240,0.8)]">
            <Link href="/admin-pages/kantata-missions-categories" id="ReportNavBtn" className="text-inherit no-underline">
              <button className="bg-blue-600 text-white py-2 px-4 rounded font-bold cursor-pointer">
                Manage Categories
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
