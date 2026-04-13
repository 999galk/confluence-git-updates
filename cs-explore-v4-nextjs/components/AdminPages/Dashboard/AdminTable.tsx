'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'csm-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'left-icon'?: string;
        variant?: string;
      };
    }
  }
}

type Column = {
  columnName: string;
  rowId: string;
};

type ReportTableProps = {
  columns: Column[];
  reports: any[];
  appName?: string;
};

export default function AdminTable({ columns, reports: initialReports, appName }: ReportTableProps) {
  const [reports, setReports] = useState(initialReports);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState<any>([]);
  const router = useRouter();

  const sanitizedApp = appName ? appName.toLowerCase().replace(/\s+/g, '-') : '';

  async function handleDelete(reportId: string) {
    setDeletingReportId(reportId);

    const res = await fetch(`/api/admin-pages/${sanitizedApp}/archive`, {
      method: 'POST',
      body: JSON.stringify({ id: reportId }),
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      setReports(reports.filter(r => (r.id ?? r.Name) !== reportId));
    } else {
      const { error } = await res.json();
      alert(error || 'Failed to archive report');
    }

    setDeletingReportId(null);
  }

  function handleEdit(reportId: string) {
    router.push(`/admin-pages/${sanitizedApp}/edit/${reportId}`);
  }

  function renderTimeCell(report: any, rowId: string) {
    let rawDate = report[rowId];
    if (report.config?.[rowId]) rawDate = report.config[rowId];
    const formatted = rawDate ? moment(rawDate).format('MM/DD/YYYY') : '—';
    return <span>{formatted}</span>;
  }

  function renderActionsCell(report: any) {
    const isEditable = appName !== 'Activity Log';

    if ((report.id ?? report.Name) === deletingReportId) {
      return <span className="text-gray-500 text-m animate-pulse">Deleting...</span>;
    }

    return (
      <div className="flex gap-2 justify-end">
        {isEditable && (
          <button onClick={() => handleEdit(report.id ?? report.Name)} aria-label="Edit">
            <csm-button left-icon="edit" variant="tertiary" />
          </button>
        )}
        <button onClick={() => handleDelete(report.id ?? report.Name)} aria-label="Delete">
          <csm-button left-icon="delete" variant="tertiary" />
        </button>
      </div>
    );
  }

  const columnDefs: ColumnDef<any>[] = columns.map(col => ({
    accessorKey: col.rowId,
    header: () => <span className="whitespace-nowrap font-semibold">{col.columnName}</span>,
    cell: info => {
      const report = info.row.original;
      if (col.rowId === 'actions') return renderActionsCell(report);
      if (col.rowId.includes('Date') || col.rowId.includes('Time')) return renderTimeCell(report, col.rowId);
      return <span className="truncate">{report[col.rowId]}</span>;
    }
  }));

  const table = useReactTable({
    data: reports,
    columns: columnDefs,
    state: {
      globalFilter,
      sorting,
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
  });

  return (
    <div className="table-wrapper flex flex-col w-full overflow-x-auto bg-white shadow rounded p-4 mb-8!" style={{ ['--column-count' as any]: columns.length }}>
      <input
        type="text"
        placeholder="Search..."
        value={globalFilter ?? ''}
        onChange={e => setGlobalFilter(e.target.value)}
        className="mb-2! mt-[60px]! p-2 border border-gray-300 rounded w-full max-w-md text-gray-800"
      />

      <table className="table w-full text-left text-m text-gray-800">
        <thead className="bg-gray-100 text-l font-semibold border-b">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  className="px-4 py-3 cursor-pointer select-none"
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {header.column.getIsSorted() === 'asc' ? ' 🔼' : header.column.getIsSorted() === 'desc' ? ' 🔽' : ''}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-8 text-gray-500">
                No reports available
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map(row => (
              <tr key={row.id} className="hover:bg-gray-50 border-b last:border-b-0">
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-2 whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="flex justify-between items-center mt-4! text-gray-800">
        <div className="space-x-2">
          <button
            className="px-3 py-1 border rounded"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </button>
          <button
            className="px-3 py-1 border rounded"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </button>
        </div>
        <div className="text-sm">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
      </div>
    </div>
  );
}
