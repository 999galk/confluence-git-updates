//CS-Explore-2020/cs-explore-v4-nextjs/app/reports/[app]/view-report/[id]/page.tsx
'use client';

import { useEffect, useState, useTransition } from 'react';
import type { CellContext } from '@tanstack/react-table';
import { useParams } from 'next/navigation';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
  ColumnResizeMode,
  getFilteredRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table';
import PageWrapper from '@/components/PageWrapper';

export default function ViewReportPage() {
  const { app, id: rawId } = useParams();
  const id = decodeURIComponent(rawId as string);
  const isRevOpp = app === 'revenue-opportunity';
  const [data, setData] = useState<any[]>([]);
  const [columns, setColumns] = useState<ColumnDef<any>[]>([]);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [pageSize, setPageSize] = useState(50);
  const [isPending, startTransition] = useTransition();
  const [summary, setSummary] = useState<any>(null);
  const [reportMeta, setReportMeta] = useState<any>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [didRewrite, setDidRewrite] = useState(false);

  // put this BEFORE your existing useEffect that calls fetchData()
  useEffect(() => {
    // Only for ps-docs, and only once
    if (app !== 'ps-docs' || !id || didRewrite) return;

    let aborted = false;

    (async () => {
      try {
        // Get the report config for urlSlug
        const res = await fetch(`/api/reports/${app}/get-report-config/${encodeURIComponent(id as string)}`);
        if (!res.ok) return; // do nothing on error; don't break other flows

        const json = await res.json();
        const report = json?.data;
        const slug = report?.urlSlug;

        if (!aborted && slug) {
          const slugSafe = slug.trim().toLowerCase().replace(/\s+/g, '-');
          const newPath = `/reports/ps-docs/view-report/${slugSafe}`;
          // replicate SailsJS behavior: update URL without navigation
          if (typeof window !== 'undefined' && window.location.pathname !== newPath) {
            window.history.replaceState(
              { additionalInformation: 'Updated the URL with JS' },
              document.title,
              newPath
            );
          }
          setDidRewrite(true);
        }
      } catch {
        // swallow to avoid impacting other report types
      }
    })();

    return () => { aborted = true; };
  }, [app, id, didRewrite]);

  useEffect(() => {
    if (!app || !id) return;

    async function fetchData() {
      try {
        const res = await fetch(`/api/reports/${app}/get-report-results/${id}`);
        if (!res.ok) throw new Error(await res.text());

        const contentType = res.headers.get('Content-Type');
        if (contentType?.includes('application/pdf')) {
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          setData([]);
          setColumns([]);
          setPdfUrl(blobUrl);
          return;
        }

        const json = await res.json();
        const rows = json.data || [];
        const headers = json.headers || (rows.length > 0 ? Object.keys(rows[0]) : []);

        setSummary(json.summary || null);
        setReportMeta(json.reportMeta || null);

        const colDefs: ColumnDef<any>[] = headers.map((header: string) => ({
          accessorKey: header,
          header: () => header,
          enableSorting: true,
          size: 200,
          enableResizing: true,
          cell: (info: CellContext<any, unknown>) => highlightMatch(String(info.getValue() ?? ''), globalFilter),

        }));

        setColumns(colDefs);
        setData(rows);
        setPdfUrl(null);
      } catch (err) {
        console.error('Failed to fetch report:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [app, id]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    columnResizeMode: 'onChange' as ColumnResizeMode,
    enableColumnResizing: true,
  });

  function highlightMatch(value: string, term: string) {
    if (!term) return value;
    const regex = new RegExp(`(${term})`, 'gi');
    return (
      <span>
        {value.split(regex).map((part, i) =>
          regex.test(part) ? (
            <mark key={i} className="bg-yellow-200 text-black">{part}</mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  }

  useEffect(() => {
    table.setPageSize(pageSize);
  }, [pageSize]);

  return (
    <PageWrapper>
      {(meta) => (
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white bg-opacity-80 z-10 flex items-center justify-center">
              <div className="text-xl font-bold text-blue-900 animate-pulse">Loading...</div>
            </div>
          )}

          <div className={`relative z-0 ${pdfUrl ? 'p-2' : 'p-8'}`}>
            {/* RevOpp custom view */}
            {isRevOpp && summary && reportMeta && (
              <div className="border p-6 rounded-md mb-8 bg-white shadow flex flex-col justify-center mt-8">
                <h3 className="text-lg font-semibold mb-4">Your RevOpp results for this {reportMeta.projectName} config:</h3>

                <h4 className="pt-3 border-t font-bold">Likely Scenario:</h4>
                <p>
                  <strong>{Number(summary.likely_QualUsers).toLocaleString()}</strong> Qualified Users saved. This equates to{' '}
                  <strong>${Number(summary.likely_ROI).toLocaleString()}</strong> in Revenue Opportunity
                </p>

                <h4 className="pt-3 border-t font-bold">Conservative Scenario:</h4>
                <p>
                  <strong>{Number(summary.conservative_QualUsers).toLocaleString()}</strong> Qualified Users saved. This equates to{' '}
                  <strong>${Number(summary.conservative_ROI).toLocaleString()}</strong> in Revenue Opportunity
                </p>

                <h5 className="pt-3 border-t font-semibold">Input Parameters</h5>
                <ul className="list-disc pl-5 text-sm">
                  <li><strong>Start Date:</strong> {summary.startDate}</li>
                  <li><strong>End Date:</strong> {summary.endDate}</li>
                  <li><strong>Project:</strong> {summary.projectName} <span className="text-muted">[{summary.projectId}]</span></li>
                  <li><strong>Mapping:</strong> {summary.mappingName} <span className="text-muted">[{summary.mappingId}]</span></li>
                  <li><strong>Page:</strong> {summary.pageName} <span className="text-muted">[{summary.pageId}]</span></li>
                  <li><strong>Goal:</strong> {summary.goalName} <span className="text-muted">[{summary.goalId}]</span></li>
                </ul>
              </div>
            )}

            {pdfUrl ? (
              <div className="w-full max-w-8xl mx-auto">
                <iframe
                  src={pdfUrl}
                  className="w-full h-[80vh] border rounded"
                  title="Report PDF"
                ></iframe>
              </div>
            ) : (
              !isRevOpp && (
                <>
                  <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
                    <div className="flex items-center gap-2">
                      <label htmlFor="pageSize">Show</label>
                      <select
                        id="pageSize"
                        value={pageSize}
                        onChange={e => setPageSize(Number(e.target.value))}
                        className="border rounded px-2 py-1"
                      >
                        {[10, 25, 50, 100].map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                      <span>entries</span>
                    </div>
                    <div>
                      <label className="mr-2">Search:</label>
                      <input
                        type="text"
                        value={globalFilter}
                        onChange={e => setGlobalFilter(e.target.value)}
                        placeholder="Search..."
                        className="border rounded px-3 py-1"
                      />
                    </div>
                  </div>

                  {isPending && (
                    <div className="text-blue-600 text-sm mb-2 animate-pulse">Processing...</div>
                  )}

                  <div className="overflow-auto border border-gray-200 rounded max-h-[55vh]">
                    <table className="min-w-fit w-full text-base font-bold table-fixed">
                      <thead>
                        {table.getHeaderGroups().map(headerGroup => (
                          <tr key={headerGroup.id}>
                            {headerGroup.headers.map(header => (
                              <th
                                key={header.id}
                                colSpan={header.colSpan}
                                style={{ width: header.getSize() }}
                                className="border px-4 py-2 text-left bg-gray-100 font-bold whitespace-nowrap relative group"
                              >
                                <div
                                  onClick={header.column.getToggleSortingHandler()}
                                  className="cursor-pointer select-none flex items-center justify-between gap-2"
                                >
                                  <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                                  <span className="text-gray-500">
                                    {header.column.getIsSorted() === 'asc'
                                      ? '🔼'
                                      : header.column.getIsSorted() === 'desc'
                                        ? '🔽'
                                        : '⇅'}
                                  </span>
                                </div>
                                {header.column.getCanResize() && (
                                  <div
                                    onMouseDown={header.getResizeHandler()}
                                    onTouchStart={header.getResizeHandler()}
                                    className="absolute right-0 top-0 h-full w-2 cursor-col-resize bg-blue-400 opacity-0 group-hover:opacity-100"
                                    style={{ transform: 'translateX(50%)', zIndex: 10 }}
                                  />
                                )}
                              </th>
                            ))}
                          </tr>
                        ))}
                      </thead>
                      <tbody>
                        {table.getRowModel().rows.map(row => (
                          <tr key={row.id} className="border-t">
                            {row.getVisibleCells().map(cell => (
                              <td
                                key={cell.id}
                                className="border px-4 py-2 whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]"
                                title={String(cell.getValue() ?? '')}
                              >
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap justify-between items-center mt-4 gap-4 bg-white pt-4">
                    <div className="text-sm text-gray-700">
                      Showing {table.getState().pagination.pageIndex * pageSize + 1} to{' '}
                      {Math.min(
                        (table.getState().pagination.pageIndex + 1) * pageSize,
                        table.getFilteredRowModel().rows.length
                      )} of {table.getFilteredRowModel().rows.length} entries
                    </div>

                    <div className="flex gap-2 items-center overflow-x-auto">
                      <button className="border px-2 py-1 rounded disabled:opacity-50"
                        onClick={() => table.setPageIndex(0)}
                        disabled={!table.getCanPreviousPage()}>
                        First
                      </button>
                      <button className="border px-2 py-1 rounded disabled:opacity-50"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}>
                        Previous
                      </button>
                      {Array.from({ length: table.getPageCount() }).map((_, i) => (
                        <button key={i}
                          className={`px-3 py-1 rounded ${i === table.getState().pagination.pageIndex ? 'bg-blue-600 text-white' : 'border'}`}
                          onClick={() => table.setPageIndex(i)}>
                          {i + 1}
                        </button>
                      )).slice(
                        Math.max(0, table.getState().pagination.pageIndex - 2),
                        Math.min(table.getPageCount(), table.getState().pagination.pageIndex + 3)
                      )}
                      <button className="border px-2 py-1 rounded disabled:opacity-50"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}>
                        Next
                      </button>
                      <button className="border px-2 py-1 rounded disabled:opacity-50"
                        onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                        disabled={!table.getCanNextPage()}>
                        Last
                      </button>
                    </div>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
