//cs-explore-v4-nextjs/components/CustomDashboard/EmbeddedDashboard.tsx
'use client';

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    QuickSightEmbedding: any;
    dashboard: any;
  }
}

export default function EmbeddedDashboard({ dashboardId }: { dashboardId: string }) {
  const [loading, setLoading] = useState(true);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmbedUrl = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/custom-dashboard?id=${dashboardId}`);
        const data = await res.json();
        setEmbedUrl(data.embedUrl);
      } catch (err) {
        console.error('Failed to fetch embed URL', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmbedUrl();
  }, [dashboardId]);

  useEffect(() => {
    if (!embedUrl) return;

    if (window.dashboard?.close) {
      window.dashboard.close();
    }

    const interval = setInterval(() => {
      const containerDiv = document.getElementById('embeddingContainer');
      if (window.QuickSightEmbedding && containerDiv) {
        clearInterval(interval);

        window.dashboard = window.QuickSightEmbedding.embedDashboard({
          url: embedUrl,
          container: containerDiv,
          scrolling: 'yes', // Enable iframe scrolling
          height: '1000px', // Fixed height for reliable scroll
          width: '100%',
          printEnabled: true,
          iframeResizeOnSheetChange: false,
          footerPaddingEnabled: true,
          sheetTabsDisabled: false,
          undoRedoDisabled: false,
          resetDisabled: false,
        });
      }
    }, 100);

    return () => clearInterval(interval);
  }, [embedUrl]);

  return (
    <>
      {loading ? (
        <div className="text-center mt-10">Loading dashboard...</div>
      ) : (
        <div
          id="embeddingContainer"
          style={{
            width: '100%',
            height: '1000px',
            overflow: 'auto',
            maxWidth: '1280px',
            margin: 'auto',
          }}
        ></div>
      )}
    </>
  );
}
