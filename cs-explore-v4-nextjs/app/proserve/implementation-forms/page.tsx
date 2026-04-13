'use client';

import ImplementationForms from '@/components/Proserve/ImplementationForms';
import PageWrapper from '@/components/PageWrapper';

export default function Page() {
  return (
    <PageWrapper>
      {(meta) => <ImplementationForms meta={meta} />}
    </PageWrapper>
  );
}
