'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';
import LegacyLoader from '@/components/Loader/LegacyLoader';

declare const gridjs: any;
declare global {
  interface Window {
    updateStatus: (id: string, checked: boolean) => void;
    $: any;
    fi: any;
  }
}

function waitForFiCommon(): Promise<void> {
  return new Promise((resolve) => {
    const interval = setInterval(() => {
      if (window.fi?.common?.sendPostRequest) {
        clearInterval(interval);
        resolve();
      }
    }, 50);
  });
}

export default function AdoptionAdminClient() {
  const ranRef = useRef(false); // guard init in dev/StrictMode

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    if (typeof window !== 'undefined') {
      (async function () {
        // --- Show loader ASAP without jQuery (works even if fi/common never loads) ---
        try {
          const el = document.getElementById('loading');
          if (el) el.style.display = 'flex';
        } catch {}

        // --- TEMP FIX: robust one-time reload if grid fails to show (runs BEFORE waits) ---
        const REDIRECT_FLAG = 'adminPageRedirected';
        const GRID_SELECTOR = '.gridjs-table, .gridjs'; // wrapper or table
        let cancelPlannedReload = false;

        const mo = new MutationObserver(() => {
          if (document.querySelector(GRID_SELECTOR)) {
            cancelPlannedReload = true;
            try { sessionStorage.removeItem(REDIRECT_FLAG); } catch {}
            mo.disconnect();
          }
        });
        try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch {}

        // Fire a check after 5s; reload once per tab if still no grid
        setTimeout(() => {
          try {
            if (cancelPlannedReload) return;
            const already = sessionStorage.getItem(REDIRECT_FLAG);
            const hasGrid = document.querySelector(GRID_SELECTOR);
            if (!hasGrid && !already) {
              sessionStorage.setItem(REDIRECT_FLAG, 'true');
              console.warn('[AdoptionGrid] Reloading page due to missing grid after timeout…');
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
                console.warn('[AdoptionGrid] Reloading page (fallback path)…');
                window.location.reload();
              }
            } catch {}
          }
        }, 5000);
        // --- END watchdog ---

        // Now proceed with your original flow
        await waitForFiCommon();

        // also fade-in via jQuery if available (optional visual nicety)
        window.$ && window.$('#loading').fadeIn(200);

        const hide = () => {
          const el = document.getElementById('loading');
          if (el) el.style.display = 'none';
        };

        try {
          const endpoint = `${window.location.protocol}//${window.location.host}/api/adoption/admin`;
          const postData = {};

          const adminRecordsString = await window.fi?.common?.sendPostRequest?.(
            endpoint,
            postData,
            'cookie',
            document.cookie
          );

          if (!adminRecordsString) {
            console.error('[AdoptionGrid] Empty response from endpoint');
            throw new Error('Empty /api/adoption/admin response');
          }

          const adminRecords = window.fi?.common?.processBinaryString?.(adminRecordsString);
          if (!adminRecords || !adminRecords.columns || !adminRecords.data) {
            console.error('[AdoptionGrid] Invalid adminRecords:', {
              raw: adminRecordsString,
              decoded: adminRecords,
            });
            throw new Error('Invalid adminRecords payload');
          }

          let { columns, data } = adminRecords;
          const consoleIdIndex = columns.findIndex((c: string) => c === 'Console Account ID');
          const salesforceIdIndex = columns.findIndex((c: string) => c === 'Salesforce Account ID');
          const approvedIndex = columns.findIndex((c: string) => c === 'Approved');

          data = data.map((row: any) => {
            const idValue = `${row[consoleIdIndex]},${row[salesforceIdIndex]}`;
            return [idValue, ...row];
          });

          columns = [
            { name: 'ID', hidden: true },
            ...columns.map((col: any, idx: number) => {
              if (idx === approvedIndex) {
                return {
                  name: col,
                  formatter: (cell: any, row: any) => {
                    const hiddenId = row.cells[0].data;
                    return gridjs.html(`
                      <input type="checkbox" ${cell == 1 ? 'checked' : ''} onclick="updateStatus('${hiddenId}', this.checked)" />
                    `);
                  },
                };
              }

              if (col === 'Console Account Name') {
                return {
                  name: col,
                  formatter: (cell: any, row: any) => {
                    const approved = row.cells[approvedIndex + 1].data;
                    const consoleId = row.cells[consoleIdIndex + 1].data;
                    if (approved == 1) {
                      const url = `${window.location.protocol}//${window.location.host}/adoption-dashboard?id=${consoleId}`;
                      return gridjs.html(`<a href="${url}" target="_blank">${cell}</a>`);
                    }
                    return cell;
                  },
                };
              }

              return col;
            }),
          ];

          const mount = document.querySelector('.grid-wrapper') as HTMLElement | null;
          if (!mount) throw new Error('Missing .grid-wrapper mount');
          if (mount.hasChildNodes()) mount.innerHTML = '';

          new gridjs.Grid({
            columns,
            data,
            search: true,
            sort: true,
            pagination: { enabled: true, limit: 10 },
          }).render(mount);

          // Grid is present; cancel any pending reload and clear the flag
          cancelPlannedReload = true;
          try { sessionStorage.removeItem(REDIRECT_FLAG); } catch {}
          mo.disconnect();
        } catch (e) {
          console.error('[AdoptionGrid] init error:', e);
        } finally {
          hide();
        }
      })();

      window.updateStatus = function (id, checked) {
        window.$ && window.$('#loading').fadeIn(500);
        const endpoint = `${window.location.protocol}//${window.location.host}/api/adoption/admin-update`;
        const data = { id, checked };

        window.fi?.common?.sendPostRequest?.(endpoint, data, 'cookie', document.cookie)
          .then(() => {
            const [consoleId, salesforceId] = id.split(',');

            document.querySelectorAll('.gridjs-tr').forEach((row) => {
              const cells = row.querySelectorAll('.gridjs-td');
              if (
                cells[0]?.textContent?.trim() === consoleId.trim() &&
                cells[2]?.textContent?.trim() === salesforceId.trim()
              ) {
                const nameCell = cells[1] as HTMLElement | null;
                const nameText = nameCell?.textContent?.trim();
                if (checked) {
                  const url = `${window.location.protocol}//${window.location.host}/adoption-dashboard?id=${consoleId}`;
                  if (nameCell) {
                    nameCell.innerHTML = `<a href="${url}" target="_blank" rel="noopener noreferrer">${nameText ?? ''}</a>`;
                  }
                } else {
                  if (nameCell) nameCell.textContent = nameText ?? '';
                }
              }
            });
          })
          .finally(() => {
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'none';
          });
      };
    }
  }, []);

  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/gridjs/6.2.0/theme/mermaid.min.css"
      />

      {/* Load jQuery and common before hydration so fi.common has $ available */}
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js" strategy="beforeInteractive" />
      <Script src="/js/common.js" strategy="beforeInteractive" />
      {/* Others can be afterInteractive */}
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/gridjs/6.2.0/gridjs.production.min.js" strategy="afterInteractive" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/pako/2.1.0/pako.min.js" strategy="afterInteractive" />

      {/* Legacy loader overlay */}
      <LegacyLoader />

      <div className="app">
        <div className="app-container p-4">
          <div className="app-header mb-6">
            <h1 className="app-header-title text-2xl font-bold text-gray-800">Adoption Records</h1>
          </div>
          <div className="grid-wrapper mt-4" />
        </div>
      </div>
    </>
  );
}
