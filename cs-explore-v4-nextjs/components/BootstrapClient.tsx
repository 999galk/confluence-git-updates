'use client';

import { useEffect } from 'react';

export default function BootstrapClient() {
  useEffect(() => {
    // @ts-ignore
    import('bootstrap/dist/js/bootstrap.bundle.min.js')
      .then(() => {
        console.log('[BootstrapClient] Bootstrap JS loaded');
      })
      .catch((err) => {
        console.error('[BootstrapClient] Failed to load Bootstrap JS:', err);
      });
  }, []);

  return null;
}

