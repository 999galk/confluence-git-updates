'use client';

import { useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';

function clampRedirect(raw: string | null, origin: string): string {
  // Default to homepage
  let redirect = raw || '/';
  try {
    // Resolve against current origin, then force same-origin + relative
    const u = new URL(redirect, origin);
    if (u.origin !== origin) return '/';
    return (u.pathname || '/') + u.search + u.hash;
  } catch {
    return '/';
  }
}

export default function LoginPageClient() {
  const params = useSearchParams();

  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const redirect = clampRedirect(params.get('redirect'), origin);

    // Bypass SSO entirely in dev
    if (process.env.NODE_ENV !== 'production') {
      signIn('credentials', {
        payload: JSON.stringify({ useMockSession: true }),
        callbackUrl: redirect, // guaranteed same-origin & relative
        redirect: true,
      });
      return;
    }

    const exchangeToken = params.get('exchangeToken');
    const host =
      params.get('host') ||
      process.env.NEXT_PUBLIC_CS_WEBAPI ||
      'https://webapi.contentsquare.com';
    const loginBase =
      process.env.NEXT_PUBLIC_CS_LOGIN ||
      'https://login.contentsquare.com';

    if (!exchangeToken) {
      const sso = new URL(loginBase);
      sso.searchParams.set('ls', 'unified-login');
      sso.searchParams.set('host', host);
      sso.searchParams.set(
        'redir',
        `${origin}/login?redirect=${encodeURIComponent(redirect)}`
      );
      window.location.replace(sso.toString());
      return;
    }

    fetch(`${host}/v2/auth/exchange/jwt/${exchangeToken}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
      },
      body: '{}',
      credentials: 'include',
      mode: 'cors',
    })
      .then((res) => res.json())
      .then(async (jwtData) => {
        const accessToken = jwtData?.payload?.accessToken;
        if (!accessToken) throw new Error('Missing access token');

        const meRes = await fetch(`${host}/v1/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const me = await meRes.json();

        if (!me?.payload?.email) throw new Error('Invalid user object');

        await signIn('credentials', {
          payload: JSON.stringify({
            user: me.payload,
            accessToken,
          }),
          callbackUrl: redirect, // stays on the current environment
          redirect: true,
        });
      })
      .catch((err) => {
        console.error('Login failed:', err);
        alert('Login failed');
      });
  }, [params]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4" />
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">Logging in…</h2>
        <p className="text-sm text-gray-500">Please wait while we authenticate you</p>
      </div>
    </div>
  );
}
