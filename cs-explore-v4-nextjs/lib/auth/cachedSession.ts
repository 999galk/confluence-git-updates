// lib/auth/cachedSession.ts
import { parse } from 'cookie';
import { requireSession } from './requireSession';
import { LRUCache } from 'lru-cache';
import { getRequestFromHeaders } from './getRequestFromHeaders';

const sessionCache = new LRUCache<string, Awaited<ReturnType<typeof requireSession>>>({
  max: 500,
  ttl: 1000 * 60 * 60, // 1 hour TTL
});

export async function cachedSession(req?: Request) {
  if (!req) req = await getRequestFromHeaders();

  const cookieHeader = req.headers.get('cookie') || '';
  const parsed = parse(cookieHeader);

  const token =
    parsed['next-auth.session-token'] ||
    parsed['__Secure-next-auth.session-token'];

  if (!token) {
    return await requireSession();
  }

  const cached = sessionCache.get(token);
  if (cached) return cached;

  const session = await requireSession();
  sessionCache.set(token, session);
  return session;
}
