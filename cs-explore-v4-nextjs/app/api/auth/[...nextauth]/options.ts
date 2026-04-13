import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db/db';
import getMockSession from '@/lib/mockSessionData';

function safeBaseUrl() {
  const raw = process.env.NEXTAUTH_URL || process.env.PUBLIC_APP_ORIGIN || '';
  return raw.replace(/[/\\]+$/, '');
}

// --- DB DEBUG HELPERS (safe logging) ---
function redactDbUrl(raw: string) {
  // Redact password between ":" and "@", keep the rest visible for debugging
  return raw.replace(/(\/\/[^:]+:)([^@]+)(@)/, '$1***$3');
}

function logDbEnvDiagnostics(tag: string) {
  const raw = process.env.DATABASE_URL || '';
  const redacted = raw ? redactDbUrl(raw) : '(missing)';
  const endsWithWhitespace = raw ? /\s$/.test(raw) : false;
  const hasAnyWhitespace = raw ? /\s/.test(raw) : false;

  console.log(`[${tag}] ENV_FILE_NAME:`, process.env.ENV_FILE_NAME);
  console.log(`[${tag}] NODE_ENV:`, process.env.NODE_ENV);
  console.log(`[${tag}] DATABASE_URL redacted:`, redacted);
  console.log(`[${tag}] DATABASE_URL length:`, raw.length);
  console.log(`[${tag}] DATABASE_URL hasWhitespace(any):`, hasAnyWhitespace);
  console.log(`[${tag}] DATABASE_URL endsWithWhitespace:`, endsWithWhitespace);
  console.log(`[${tag}] DATABASE_URL tail(JSON):`, JSON.stringify(raw.slice(-15)));

  // Try parsing to extract host/port similarly to how Prisma cares about these pieces
  try {
    const u = new URL(raw);
    console.log(`[${tag}] parsed host:`, u.hostname);
    console.log(`[${tag}] parsed port:`, JSON.stringify(u.port));
  } catch (e: any) {
    console.log(`[${tag}] URL() parse failed:`, e?.message || e);
  }
}
// --- END DB DEBUG HELPERS ---

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Contentsquare SSO',
      credentials: { payload: { type: 'text' } },
      async authorize(credentials) {
        const raw = credentials?.payload;
        if (!raw) return null;

        try {
          const parsed = JSON.parse(raw);
          const useMockSession = !!parsed.useMockSession;

          // ---- MOCK PATH (lightweight) ----
          if (useMockSession) {
            const mock = getMockSession();
            const session_id = uuidv4();

            // pull projects/accounts directly from mock (avoid large cookie/jwt)
            const projects: any[] = mock.projects ?? [];
            const accounts: number[] = mock.accounts ?? [];
            const accessToken: string | undefined = mock.accessToken ?? undefined;

            const u = mock.user || {};
            const sessionPayload = {
              user: {
                id: u.id,
                email: u.email,
                jobTitle: u.jobTitle,
                position: u.position,
                firstname: u.firstname ?? u.firstName,
                lastname: u.lastname ?? u.lastName,
                username: u.username ?? u.email,
                roles: u.roles,
                accessCustomers: u.accessCustomers ?? u.accounts,
                gdprVersion: u.gdprVersion,
                locale: u.locale,
                timezoneId: u.timezoneId ?? u.timezone,
                type: u.type,
                consoleAdmin: u.consoleAdmin,
              },
              projects,
              accounts,
            };

            // --- DB DIAGNOSTICS + PING (same code path as upsert) ---
            logDbEnvDiagnostics('AUTHORIZE:MOCK');
            try {
              await db.$connect();
              const ping = await db.$queryRawUnsafe('SELECT 1 as ok');
              console.log('[AUTHORIZE:MOCK] DB ping:', ping);
            } catch (e: any) {
              console.error('[AUTHORIZE:MOCK] DB connect/ping failed:', e?.message || e);
            }
            // --- END DB DIAGNOSTICS + PING ---

            await db.session.upsert({
              where: { session_id },
              update: {
                payload: JSON.stringify(sessionPayload),
                createdAt: new Date(),
              },
              create: {
                session_id,
                payload: JSON.stringify(sessionPayload),
                createdAt: new Date(),
              },
            });

            return {
              id: String(u.id),
              session_id,
              accessToken, // keep small; no giant payload on token
            };
          }

          // ---- NORMAL PATH ----
          let user = parsed.user;
          const accessToken: string | undefined = parsed.accessToken;

          if (!user || !user.email) return null;

          const session_id = uuidv4();
          // const baseUrl = safeBaseUrl();
          let projects: any[] = [];
          let accounts: number[] = [];

          // if (accessToken) {
          //   try {
          //     const meUrl = `${baseUrl}/api/me`;
          //     const res = await fetch(meUrl, {
          //       headers: { Authorization: `Bearer ${accessToken}` },
          //     });

          //     if (!res.ok) {
          //       console.warn('[/api/me] non-OK response:', res.status, res.statusText);
          //     } else {
          //       const json = await res.json();
          //       projects = json?.payload?.projects ?? [];
          //       accounts = json?.payload?.accounts ?? [];
          //     }
          //   } catch (e) {
          //     console.warn('[/api/me] fetch failed:', (e as Error).message);
          //   }
          // }

          const sessionPayload = {
            user: {
              id: user.id,
              email: user.email,
              jobTitle: user.jobTitle,
              position: user.position,
              firstname: user.firstname ?? user.firstName,
              lastname: user.lastname ?? user.lastName,
              username: user.username ?? user.email,
              roles: user.roles,
              accessCustomers: user.accessCustomers ?? user.accounts,
              gdprVersion: user.gdprVersion,
              locale: user.locale,
              timezoneId: user.timezoneId ?? user.timezone,
              type: user.type,
              consoleAdmin: user.consoleAdmin,
            },
            projects,
            accounts,
          };

          // --- DB DIAGNOSTICS + PING (same code path as upsert) ---
          logDbEnvDiagnostics('AUTHORIZE');
          try {
            await db.$connect();
            const ping = await db.$queryRawUnsafe('SELECT 1 as ok');
            console.log('[AUTHORIZE] DB ping:', ping);
          } catch (e: any) {
            console.error('[AUTHORIZE] DB connect/ping failed:', e?.message || e);
          }
          // --- END DB DIAGNOSTICS + PING ---

          await db.session.upsert({
            where: { session_id },
            update: {
              payload: JSON.stringify(sessionPayload),
              createdAt: new Date(),
            },
            create: {
              session_id,
              payload: JSON.stringify(sessionPayload),
              createdAt: new Date(),
            },
          });

          return {
            id: String(user.id),
            session_id,
            accessToken,
          };
        } catch (err) {
          console.error('Error parsing payload or loading session:', err);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 15 * 24 * 60 * 60,
  },

  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-next-auth.session-token'
          : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user && typeof user === 'object') {
        const u = user as any;
        if (u.session_id) token.session_id = u.session_id;
        if (u.accessToken !== undefined) token.accessToken = u.accessToken;
      }
      return token;
    },

    async session({ session, token }) {
      const sessionId = (token as any).session_id;
      if (!sessionId) return session;

      try {
        const dbSession = await db.session.findUnique({
          where: { session_id: sessionId },
        });

        if (dbSession?.payload) {
          const parsed = JSON.parse(dbSession.payload);
          session.user = parsed.user;
          session.projects = parsed.projects;
          session.accounts = parsed.accounts;
        } else {
          session.user = {} as any;
          session.projects = [];
          session.accounts = [];
        }
      } catch {
        session.user = {} as any;
        session.projects = [];
        session.accounts = [];
      }

      return session;
    },
  },

  pages: {
    signIn: '/login',
  },
};
