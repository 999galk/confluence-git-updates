// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export const config = {
  matcher: ['/:path*'],
}

// Explicit allow-list for page routes
const ALLOWED_PATHS = [
  /^\/$/, // home
  /^\/dhi(?:\/.*)?$/,
  /^\/custom-dashboard(?:\/.*)?$/,
  // /^\/adoption-admin(?:\/.*)?$/,
  /^\/reports\/hsbc-report(?:\/.*)?$/,
]

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  /* -------------------------
     PUBLIC / STATIC ROUTES
  -------------------------- */
  const isPublic =
    pathname === '/login' ||
    pathname === '/api/auth/exchange' ||
    pathname === 'api/auth/token-login' ||
    pathname.startsWith('/api/auth') ||
    // pathname.startsWith('/api/adoption') ||
    pathname.startsWith('/_next/static') ||
    pathname.startsWith('/_next/image') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/fonts/') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/manifest.json' ||
    pathname === '/sureroute-test-object.html' ||
    // Any direct static file (covers .js chunks, maps, css, images, fonts, html)
    /\.(png|jpg|jpeg|gif|webp|svg|ico|css|js|txt|map|html|woff|woff2|ttf|eot|otf)$/.test(
      pathname
    )

  // Helper to ensure we always pass pathname to server components
  const nextWithPathHeaders = (extra?: Record<string, string>) => {
    const res = NextResponse.next()
    res.headers.set('x-pathname', pathname)
    if (extra) {
      for (const [k, v] of Object.entries(extra)) res.headers.set(k, v)
    }
    return res
  }

  if (isPublic) {
    return nextWithPathHeaders({ 'x-public-route': '1' })
  }

  /* -------------------------
     API ROUTES (JWT protected)
  -------------------------- */
  if (pathname.startsWith('/api/')) {
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token) {
      // Also include pathname for easier debugging
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        {
          status: 401,
          headers: {
            'content-type': 'application/json',
            'x-pathname': pathname,
          },
        }
      )
    }

    return nextWithPathHeaders({ 'x-authenticated-user': (token.email ?? token.sub ?? '1') as string })
  }

  /* -------------------------
     PAGE ROUTES ALLOW-LIST
  -------------------------- */
  const isAllowedPage = ALLOWED_PATHS.some((regex) => regex.test(pathname))

  if (!isAllowedPage) {
    // Return real 404 (keep pathname header for server components/logging)
    const res = NextResponse.rewrite(new URL('/404', req.url))
    res.headers.set('x-pathname', pathname)
    return res
  }

  return nextWithPathHeaders()
}