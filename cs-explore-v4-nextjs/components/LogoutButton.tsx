'use client';

import { useState } from 'react';
import LegacyLoader from '@/components/Loader/LegacyLoader';

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true); // show loader immediately
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      window.location.href = '/login'; // redirect
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <>
      <button
        onClick={handleLogout}
        className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white z-10"
      >
        Logout
      </button>

      {loading && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center">
          <LegacyLoader />
        </div>
      )}
    </>
  );
}
