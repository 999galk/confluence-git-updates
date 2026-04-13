'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const router = useRouter();

  useEffect(() => {
    if (error.message === 'UNAUTHORIZED') {
      router.push('/login'); // 👈 redirect to login if unauthorized
    } else {
      console.error(error);
    }
  }, [error, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2 className="text-2xl font-bold">Something went wrong!</h2>
    </div>
  );
}
