'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import DhiDashboard from './DhiDashboard';
import LegacyLoader from '@/components/Loader/LegacyLoader';

declare global {
  interface Window {
    fi?: any;
    jQuery?: any;
  }
}

export default function DhiDashboardClient({ children }: { children: React.ReactNode }) {
  const [customerName, setCustomerName] = useState('Customer');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const REDIRECT_FLAG = 'dhiPageRedirected';
    const CHART_SELECTOR = '#pillarScoresTimeSeriesChart svg'; // c3.js renders an <svg>
    let cancelPlannedReload = false;

    const mo = new MutationObserver(() => {
      if (document.querySelector(CHART_SELECTOR)) {
        cancelPlannedReload = true;
        try { sessionStorage.removeItem(REDIRECT_FLAG); } catch { }
        mo.disconnect();
      }
    });
    try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch { }

    setTimeout(() => {
      try {
        if (cancelPlannedReload) return;
        const already = sessionStorage.getItem(REDIRECT_FLAG);
        const hasChart = document.querySelector(CHART_SELECTOR);
        if (!hasChart && !already) {
          sessionStorage.setItem(REDIRECT_FLAG, 'true');
          console.warn('[DHI] Reloading page due to missing pillarScores chart after timeout…');
          try {
            window.location.replace(window.location.href);
          } catch {
            try { window.location.reload(); } catch { window.history.go(0); }
          }
        }
      } catch (e) {
        try {
          const already = sessionStorage.getItem(REDIRECT_FLAG);
          if (!already) {
            sessionStorage.setItem(REDIRECT_FLAG, 'true');
            console.warn('[DHI] Reloading page (fallback path)…');
            window.location.reload();
          }
        } catch { }
      }
    }, 5000);

    const fetchSession = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const idParam = params.get('id');
        const apiUrl = idParam ? `/api/dhi?id=${encodeURIComponent(idParam)}` : '/api/dhi';

        const res = await fetch(apiUrl, {
          credentials: 'include',
          cache: 'no-store',
          headers: { accept: 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`fetch failed (status ${res.status})${text ? ` - ${text}` : ''}`);
        }

        const data = await res.json();

        const set = (id: string, value: string) => {
          const el = document.getElementById(id) as HTMLInputElement | null;
          if (el) el.value = value;
        };

        set('dhiApiToken', data.token);
        set('dhiCustomerId', String(data.customerId ?? ''));
        set('dhiDailyScoreEndpoint', data.dailyScoreEndpoint);
        set('dhiIndustryAverageEndpoint', data.industryAverageEndpoint);
        set('dhiScoreProjectEndpoint', data.scoreProjectEndpoint);
        set('dhiScoreProjectAverageEndpoint', data.scoreProjectAverageEndpoint);
        set('dhiProjects', JSON.stringify(data.projects));
        set('authorizedProjectIds', data.authorizedProjectIds?.join(',') ?? '');

        setCustomerName(
          data.projects?.find((p: any) => p.customerId === data.customerId)?.customerName || 'Customer'
        );

        setReady(true);
      } catch (err) {
        console.error('Failed to fetch DHI data:', err);
      }
    };

    fetchSession();
  }, []);

  return (
    <>
      {/* Styles */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/c3/0.7.20/c3.min.css"
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
      />
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css"
        crossOrigin="anonymous"
      />

      <LegacyLoader />

      {/* Hidden Inputs */}
      <input type="hidden" id="dhiApiToken" />
      <input type="hidden" id="dhiCustomerId" />
      <input type="hidden" id="dhiDailyScoreEndpoint" />
      <input type="hidden" id="dhiIndustryAverageEndpoint" />
      <input type="hidden" id="dhiScoreProjectEndpoint" />
      <input type="hidden" id="dhiScoreProjectAverageEndpoint" />
      <input type="hidden" id="dhiProjects" />
      <input type="hidden" id="authorizedProjectIds" />

      <DhiDashboard customerName={customerName}>{children}</DhiDashboard>

      {/* Scripts */}
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js" strategy="beforeInteractive" />
      <Script id="jquery-global" strategy="afterInteractive">
        {`window.$ = window.jQuery = window.jQuery || window.$;`}
      </Script>
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/d3/5.8.2/d3.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/c3/0.7.20/c3.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/pako/2.1.0/pako.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js" strategy="afterInteractive" />
      <Script src="/js/common.js" strategy="afterInteractive" />
      <Script src="/js/dhi.js" strategy="afterInteractive" />
      <Script src="/js/radar-chart.js" strategy="afterInteractive" />

      {/* DHI Init Script */}
      {ready && (
        <Script id="dhi-init" strategy="afterInteractive">
          {`
            const today = new Date();
            const maxDate = today.toISOString().slice(0, 10);

            $(document).ready(async function () {
              $('#loading').fadeIn(500);

              await fi.common.loadCacheFromIndexedDB();

              const token = $("#dhiApiToken").val();
              const customerId = parseInt($("#dhiCustomerId").val());
              const dailyScoreEndpoint = $("#dhiDailyScoreEndpoint").val();
              const industryAverageEndpoint = $("#dhiIndustryAverageEndpoint").val();
              const scoreProjectEndpoint = $("#dhiScoreProjectEndpoint").val();
              const scoreProjectAverageEndpoint = $("#dhiScoreProjectAverageEndpoint").val();

              const startDate = "2022-01-01";
              const endDate = maxDate;
              const deviceType = 0;

              const usageKey = \`timestamp-\${customerId}\`;
              const usageTimestamp = localStorage.getItem(usageKey);
              const now = Date.now();

              const dailyScoreCache = fi?.common?.getFromSession?.("dailyScore");
              const industryAvgCache = fi?.common?.getFromSession?.("industryAverage");
              const scoreProjectCache = fi?.common?.getFromSession?.("scoreProject");
              const scoreProjectAvgCache = fi?.common?.getFromSession?.("scoreProjectAverage");

              const needsRefresh = !dailyScoreCache || !industryAvgCache || !scoreProjectCache || !scoreProjectAvgCache ||
                !usageTimestamp || (now - parseInt(usageTimestamp, 10) >= 24 * 60 * 60 * 1000);

              if (needsRefresh) {
                const dailyScoreData = { customerId, startDate, endDate, deviceType };
                const industryAverageData = { startDate, endDate, deviceType };
                const scoreProjectData = { customerId, startDate, endDate, deviceType };
                const scoreProjectAverageData = { customerId, startDate, endDate, deviceType };

                const requests = [
                  fi.common.sendPostRequest(dailyScoreEndpoint, dailyScoreData, "authorization", token)
                    .then(response => fi.common.saveToSession("dailyScore", response.data)),
                  fi.common.sendPostRequest(industryAverageEndpoint, industryAverageData, "authorization", token)
                    .then(response => fi.common.saveToSession("industryAverage", response.data)),
                  fi.common.sendPostRequest(scoreProjectEndpoint, scoreProjectData, "authorization", token)
                    .then(response => fi.common.saveToSession("scoreProject", response.data)),
                  fi.common.sendPostRequest(scoreProjectAverageEndpoint, scoreProjectAverageData, "authorization", token)
                    .then(response => fi.common.saveToSession("scoreProjectAverage", response.data)),
                ];

                Promise.all(requests)
                  .then(() => {
                    localStorage.setItem(usageKey, Date.now().toString());
                    try {
                      const authorizedProjectIds = $("#authorizedProjectIds").val();
                      fi.dhi.init(authorizedProjectIds);
                      $('#dataExport').on('click', function () {
                        fi.dhi.dataExportInit();
                      });
                    } catch (e) {
                      console.error("DHI Init failed:", e);
                    }
                  })
                  .catch(error => {
                    console.error("Fetch error:", error);
                  });
              } else {
                try {
                  const authorizedProjectIds = $("#authorizedProjectIds").val();
                  fi.dhi.init(authorizedProjectIds);
                  $('#dataExport').on('click', function () {
                    fi.dhi.dataExportInit();
                  });
                } catch (e) {
                  console.error("DHI Init failed:", e);
                }
              }
            });
          `}
        </Script>
      )}
    </>
  );
}
