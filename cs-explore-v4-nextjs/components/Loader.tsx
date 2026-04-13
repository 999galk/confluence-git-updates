'use client';

export default function Loader({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div id="loading" className="fixed inset-0 bg-white bg-opacity-70 flex items-center justify-center z-50">
      <div className="text-xl font-bold text-blue-900 animate-pulse">Loading...</div>
    </div>
  );
}
