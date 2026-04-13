// components/THG/ExportCSV.tsx
'use client';

export default function ExportCSV({ campaigns }: { campaigns: any[] }) {
  const downloadCSV = () => {
    if (!campaigns.length) return;

    const headers = Object.keys(campaigns[0]);
    const rows = [headers, ...campaigns.map(row => headers.map(h => row[h] ?? ''))];
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });

    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'campaigns.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="p-2 mt-3 text-right">
      <button className="bg-blue-600 text-white py-2 px-4 rounded font-bold cursor-pointer" onClick={downloadCSV}>
        <csm-icon name="download" className="mr-2" /> Download CSV
      </button>
    </div>
  ); 
}
