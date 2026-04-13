// components/Reports/Dashboard/ReportTable.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';

type Column = {
  columnName: string;
  rowId: string;
};

type ReportTableProps = {
  columns: Column[];
  reports: any[];
  appName?: string;
};

export default function ReportTable({ columns, reports: initialReports, appName }: ReportTableProps) {
  const [reports, setReports] = useState(initialReports);
  const [tableReady, setTableReady] = useState(false);
  const router = useRouter();
  const sanitizedApp = appName ? appName.toLowerCase().replace(/\s+/g, '-') : '';
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);

  // NEW: pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    customElements.whenDefined('csm-table').then(() => {
      setTableReady(true);
    });
  }, []);

  // (kept as-is) — your polling effect
  if (appName !== 'THG Bookings') {
    useEffect(() => {
      const interval = setInterval(fetchStatusUpdates, 10000);
      return () => clearInterval(interval);
    }, [reports]);
  }

  // NEW: derive page data
  const total = reports.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageReports = useMemo(() => {
    const start = (page - 1) * pageSize;
    return reports.slice(start, start + pageSize);
  }, [reports, page, pageSize]);

  // NEW: keep page in range when data/pageSize change
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const handleDownload = (reportId: string) => {
    const href = `/api/reports/${sanitizedApp}/download-report/${reportId}`;
    window.location.href = href;
  };

  async function fetchStatusUpdates() {
    const reportIds = reports.map(r => r.reportId);
    const res = await fetch(`/api/reports/${sanitizedApp}/get-status`, {
      method: 'POST',
      body: JSON.stringify({ list: reportIds }),
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      const data = await res.json();
      setReports(prevReports =>
        prevReports.map(r => {
          const updated = data.list.find((u: any) => u.reportId === r.reportId);
          if (updated && updated.status === 'completed' && r.status !== 'completed') {
            const audio = new Audio('/audio/notification.mp3');
            audio.play();
          }
          return updated ? { ...r, ...updated } : r;
        })
      );
    }
  }

  async function handleDelete(reportId: string) {
    setDeletingReportId(reportId);

    const res = await fetch(`/api/reports/${sanitizedApp}/archive`, {
      method: 'POST',
      body: JSON.stringify({ id: reportId }),
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      setReports(prev => prev.filter(r => (r.reportId ?? r.id) !== reportId));
    } else {
      alert('Failed to archive report');
    }

    setDeletingReportId(null);
  }

  function handleEdit(reportId: string) {
    router.push(`/reports/${sanitizedApp}/edit/${reportId}`);
  }

  function getDeviceIcons(deviceId: string) {
    return (
      <>
        {deviceId?.includes('2') && <i className="fas fa-mobile-alt mr-1" />}
        {deviceId?.includes('3') && <i className="fas fa-tablet-alt mr-1" />}
        {deviceId?.includes('1') && <i className="fas fa-desktop mr-1" />}
      </>
    );
  }

  function getErrorMessage(payload: string): string {
    try {
      const match = payload?.match(/["']message["']\s*:\s*["']([^"']+)["']/);
      if (match) return match[1];
    } catch (e) {
      console.error('Failed to parse payload:', e);
    }
    return 'Processing Error';
  }

  function renderStatusCell(report: any) {
    const status = report.status;

    if (status === 'completed') {
      return (
        <div className="results-cell flex gap-2">
          <csm-button
            left-icon="view"
            variant="tertiary"
            onClick={() => router.push(`/reports/${sanitizedApp}/view-report/${report.reportId}`)}
          />
          {appName !== 'Revenue Opportunity' && (
            <csm-button
              left-icon="download"
              variant="tertiary"
              onClick={() => handleDownload(report.reportId)}
            />
          )}
        </div>
      );
    }

    if (status === 'saved') {
      return (
        <div className="progress text-m p-2 bg-gray-100 text-gray-600">
          <div className="progress-bar bg-secondary p-2 w-full text-center">Waiting to process</div>
        </div>
      );
    }

    if (status === 'Approved') {
      return (
        <div className="progress text-m p-1 bg-[#89afa6] text-white text-opacity-60 rounded-lg">
          <div className="progress-bar bg-secondary p-2 w-full text-center">Approved</div>
        </div>
      );
    }

    if (status === 'Pending approval') {
      return (
        <div className="progress text-m p-1 bg-[#c57070] text-white text-opacity-60 rounded-lg">
          <div className="progress-bar bg-secondary p-2 w-full text-center">Pending approval</div>
        </div>
      );
    }

    if (status === 'running') {
      return (
        <div className="progress text-m animate-pulse p-2">
          <div className="progress-bar progress-bar-striped progress-bar-animated p-2 w-full text-center">
            Processing...
          </div>
        </div>
      );
    }

    if (status === 'failed') {
      const errorMsg = getErrorMessage(report.payload);
      return (
        <div className="progress text-sm p-1">
          <div className="bg-red-600 text-white py-1 px-2 text-center rounded">
            {errorMsg}
          </div>
        </div>
      );
    }

    return null;
  }

  function renderActionsCell(report: any) {
    const status = report.status;
    const isEditable = !['Revenue Opportunity', 'CSM Reports', 'Page Comparator', 'Out Of Stock Report', 'File Share', 'HSBC Report'].includes(appName || '');

    const currentId = report.reportId ?? report.id;
    if (currentId === deletingReportId) {
      return (
        <div className="flex justify-center items-center py-2 text-sm text-gray-500">
          <div className="animate-pulse">Deleting...</div>
        </div>
      );
    }

    if (status === 'saved') {
      return (
        <div className="progress text-m p-2 bg-gray-100 text-gray-600">
          <div className="progress-bar bg-secondary p-2 w-full text-center">Waiting to process</div>
        </div>
      );
    }

    if (status === 'running') {
      return (
        <div className="text-m text-gray-500 animate-pulse">Processing...</div>
      );
    }
    const id = report.reportId ?? report.id;
    return (
      <div className="flex gap-2 items-center">
        <button onClick={() => handleDelete(report.reportId ?? report.id)} aria-label="Delete">
          <csm-button left-icon="delete" variant="tertiary" />
        </button>
        {isEditable && (
          <csm-button
            left-icon="edit"
            variant="tertiary"
            aria-label="Edit"
            onClick={() => handleEdit(id)}
          />
        )}
      </div>
    );
  }

  function renderSettingsCell(report: any, rowId: string) {
    const props = rowId.split(',').map(prop => prop.trim());

    return (
      <div className="revenue-cell">
        {props.map((prop, idx) => (
          <span key={idx} className="block">
            <strong>{prop}:</strong> {report[prop]}
          </span>
        ))}
      </div>
    );
  }

  function renderTimeCell(report: any, rowId: string) {
    let rawDate = report[rowId];

    if (report.config && typeof report.config === 'object' && rowId in report.config) {
      rawDate = report.config[rowId];
    }

    const formatted = rawDate ? moment(rawDate).format("MM/DD/YYYY") : '—';

    return (
      <div className="revenue-cell">
        <span>{formatted}</span>
      </div>
    );
  }

  if (!tableReady) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <div className="loader">Loading...</div>
      </div>
    );
  }

  // helpers for footer
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);

  return (
    <div className="table-wrapper flex-col" style={{ ['--column-count' as any]: columns.length }}>
      <div className="table-scroll max-h-[calc(100vh-220px)] overflow-y-auto overscroll-contain pr-2">
        <csm-table className="csm-table block w-full" id="csm-table">
          <csm-table-header-row>
            {columns.map((col, index) => (
              <csm-table-header-cell key={index}>
                <csm-label small>{col.columnName}</csm-label>
              </csm-table-header-cell>
            ))}
          </csm-table-header-row>

          {pageReports.length === 0 ? (
            <csm-table-row>
              <csm-table-cell colSpan={columns.length} className="text-center">
                No reports available
              </csm-table-cell>
            </csm-table-row>
          ) : (
            pageReports.map((report) => (
              <csm-table-row
                key={report.reportId ?? report.id}
                data-report-id={report.reportId}
                className="min-h-[96px] h-auto"
              >
                {columns.map((col, colIndex) => {
                  const value = report[col.rowId];

                  if (col.rowId === 'deviceId') {
                    return (
                      <csm-table-cell key={colIndex}>
                        <div className="flex gap-1">{getDeviceIcons(value)}</div>
                      </csm-table-cell>
                    );
                  }

                  if (col.rowId === 'status') {
                    return <csm-table-cell key={colIndex}>{renderStatusCell(report)}</csm-table-cell>;
                  }

                  if (col.rowId === 'actions') {
                    return <csm-table-cell key={colIndex}>{renderActionsCell(report)}</csm-table-cell>;
                  }

                  if (col.columnName === "Settings") {
                    return (
                      <csm-table-cell key={colIndex}>
                        {renderSettingsCell(report, col.rowId)}
                      </csm-table-cell>
                    );
                  }

                  if (col.rowId.includes('Date') || col.rowId.includes('Time')) {
                    return (
                      <csm-table-cell key={colIndex}>
                        {renderTimeCell(report, col.rowId)}
                      </csm-table-cell>
                    );
                  }

                  if (col.rowId === 'channel_deliverable') {
                    return (
                      <csm-table-cell key={colIndex}>
                        {Array.isArray(value) ? (
                          <ul className="list-disc ml-4">
                            {value.map((item: any, idx: number) => (
                              <li key={idx}>
                                {item.channel} – {item.deliverable}
                              </li>
                            ))}
                          </ul>
                        ) : typeof value === 'object' && value !== null ? (
                          <span>{value.channel} – {value.deliverable}</span>
                        ) : (
                          <span>{String(value)}</span>
                        )}
                      </csm-table-cell>
                    );
                  }

                  return (
                    <csm-table-cell key={colIndex}>
                      <csm-label small>{value}</csm-label>
                    </csm-table-cell>
                  );
                })}
              </csm-table-row>
            ))
          )}
        </csm-table>
      </div>

      {/* Pagination footer */}
      <div className="sticky bottom-0 z-10 bg-white/90 backdrop-blur border-t px-3 py-2 flex flex-wrap items-center gap-3 justify-between">
        <div className="text-sm">
          Showing <span className="font-medium">{startIdx}</span>–<span className="font-medium">{endIdx}</span> of{' '}
          <span className="font-medium">{total}</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm">Rows per page:</label>
          <select
            className="border rounded px-2 py-1 text-sm"
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
          >
            {[10, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            className="px-2 py-1 border rounded text-sm disabled:opacity-50"
            onClick={() => setPage(1)}
            disabled={page === 1}
            aria-label="First page"
          >
            «
          </button>
          <button
            className="px-2 py-1 border rounded text-sm disabled:opacity-50"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            aria-label="Previous page"
          >
            ‹
          </button>
          <span className="px-2 text-sm">
            Page <span className="font-medium">{page}</span> / <span className="font-medium">{totalPages}</span>
          </span>
          <button
            className="px-2 py-1 border rounded text-sm disabled:opacity-50"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            aria-label="Next page"
          >
            ›
          </button>
          <button
            className="px-2 py-1 border rounded text-sm disabled:opacity-50"
            onClick={() => setPage(totalPages)}
            disabled={page === totalPages}
            aria-label="Last page"
          >
            »
          </button>
        </div>
      </div>
    </div>
  );
}
