'use client';

import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import AdoptionDashboard from '@/components/Adoption/AdoptionDashboard';
import LegacyLoader from '@/components/Loader/LegacyLoader';

export default function AdoptionDashboardClient({
  id: fallbackId,
  salesforceAccountId,
  hasPrivacyConsent,
}: {
  id: string;
  salesforceAccountId: string;
  hasPrivacyConsent: boolean;
}) {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || fallbackId;

  return (
    <>
      {/* Styles */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/flatpickr/4.6.13/flatpickr.min.css"
      />
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/select2/4.1.0-rc.0/css/select2.min.css"
      />
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/c3/0.7.20/c3.min.css"
      />
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
      />

      {/* jQuery */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"
        strategy="beforeInteractive"
      />
      <Script id="jquery-global" strategy="afterInteractive">
        {`window.$ = window.jQuery = window.jQuery || window.$;`}
      </Script>

      {/* Flatpickr */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/flatpickr/4.6.13/flatpickr.min.js"
        strategy="afterInteractive"
      />

      {/* Select2 */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/select2/4.1.0-rc.0/js/select2.min.js"
        strategy="afterInteractive"
      />

      {/* Other Libraries */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/pako/2.1.0/pako.min.js"
        strategy="afterInteractive"
      />
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/d3/5.8.2/d3.min.js"
        strategy="afterInteractive"
      />
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/c3/0.7.20/c3.min.js"
        strategy="afterInteractive"
      />

      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.4/moment.min.js"
        strategy="afterInteractive"
      />
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"
        strategy="afterInteractive"
      />
      <Script
        src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"
        strategy="afterInteractive"
      />

      {/* App Scripts */}
      <Script src="/js/common.js" strategy="afterInteractive" />
      <Script src="/js/adoption.js" strategy="afterInteractive" />

      {/* Init Script */}
      <Script id="adoption-init" strategy="afterInteractive">
        {`
          $(document).ready(function () {
            $('#loading').fadeIn(500);

            window.fi?.common?.loadCacheFromIndexedDB?.().then(() => {
              const adoptionId = $('#adoptionId').val();
              const usageWrapper = window.fi?.common?.getFromSession?.(\`userUsage-\${adoptionId}\`);
              const usageData = usageWrapper ? usageWrapper.response : null;
              const usageTimestamp = localStorage.getItem(\`timestamp-\${adoptionId}\`);
              const now = Date.now();

              const needsRefresh =
                !usageData || !usageTimestamp || (now - parseInt(usageTimestamp, 10) >= 24 * 60 * 60 * 1000);

              if (needsRefresh) {
                const endpoint = \`\${window.location.origin}/api/adoption/data\`;
                const data = { id: adoptionId };

                const requests = [
                  window.fi?.common?.sendPostRequest?.(endpoint, data, 'cookie', document.cookie)
                    .then(response => window.fi?.common?.saveToSession?.(\`userUsage-\${adoptionId}\`, { response }))
                ];

                Promise.all(requests)
                  .then(() => {
                    localStorage.setItem(\`timestamp-\${adoptionId}\`, Date.now().toString());
                    window.fi?.adoption?.init?.();
                  })
                  .catch(error => {
                    console.error('[AdoptionInit] Error:', error);
                    window.fi?.adoption?.init?.();
                  });
              } else {
                window.fi?.adoption?.init?.();
              }
            }).catch((err) => {
              console.error('[AdoptionInit] Failed to load cache:', err);
              window.fi?.adoption?.init?.();
            });
          });
        `}
      </Script>

      <Script id="download-icon-centered-row" strategy="afterInteractive">
        {`
          $(function () {
            const $apply = $('#applyFilters');
            if (!$apply.length || $('#downloadExcelBtn').length) return;

            // Build the icon button
            const $btn = $(\`
              <button id="downloadExcelBtn" type="button" title="Download Excel" aria-label="Download Excel">
                <i class="fa fa-download" aria-hidden="true"></i>
              </button>
            \`);
            // Minimal styles (kept inline to avoid Tailwind purge)
            $btn.css({
              border: '1px solid #e5e7eb',
              background: '#fff',
              padding: '8px 10px',
              borderRadius: '8px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              lineHeight: 1,
              cursor: 'pointer'
            });

            // Wrap Apply in a 3-column grid: [spacer][Apply centered][icon at right]
            $apply.wrap('<div class="cs-center-cell"></div>');
            const $center = $apply.parent();
            $center.wrap('<div class="cs-actions-row"></div>');
            const $row = $center.parent('.cs-actions-row');

            // Insert left spacer and right cell with the icon
            $row.prepend('<div class="cs-left-cell"></div>');
            $row.append($('<div class="cs-right-cell"></div>').append($btn));

            // Grid layout keeps Apply centered regardless of the icon width
            $row.css({
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              gap: '8px'
            });
            $center.css({ justifySelf: 'center' });
            $row.find('.cs-right-cell').css({ justifySelf: 'end' });

            // Hook up the export
            $(document).on('click', '#downloadExcelBtn', function () {
              window.fi?.adoption?.dataExportInit?.();
            });
          });
        `}
      </Script>

      {/* Page Content */}
      <main className="min-h-screen bg-gray-50 p-4">
        <LegacyLoader />
        <input type="hidden" id="adoptionId" value={id} />
        <input type="hidden" id="salesforceAccountId" value={salesforceAccountId} />
        <input type="hidden" id="hasPrivacyConsent" value={hasPrivacyConsent ? 'true' : 'false'} />
        <AdoptionDashboard />
      </main>
    </>
  );
}
