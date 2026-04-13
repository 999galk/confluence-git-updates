'use client';
import React from 'react';
import PageWrapper from '@/components/PageWrapper';
import KantataForm from '@/components/Proserve/KantataMissionForm';

type ClientSession = { user?: { email?: string | null } } | null;

export default function MissionRequestClient({ session }: { session: ClientSession }) {
  return (
    <PageWrapper>
      {(meta: any) => <KantataForm meta={meta} session={session} />}
    </PageWrapper>
  );
}
