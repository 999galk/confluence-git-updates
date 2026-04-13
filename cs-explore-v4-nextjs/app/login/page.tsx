// app/login/page.tsx
'use client';

export const dynamic = 'force-dynamic';

import { Suspense } from 'react';
import LoginPageClient from '@/components/Login/LoginPageClient';

export default function LoginPage() {
  return (
    <Suspense fallback={<div />}>
      <LoginPageClient />
    </Suspense>
  );
}
