// app/api/auth/token-login/route.ts

import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { NextAuthOptions, Session } from 'next-auth';
import type { JWT } from 'next-auth/jwt';

// Types from CSX
type CsxUser = {
  id: number;
  email: string;
  jobTitle: string;
  position: string;
  firstname: string;
  lastname: string;
  username: string;
  roles: string[];
  accessCustomers: number[];
  gdprVersion: string | null;
  locale: string;
  timezoneId: string;
  type: string;
  consoleAdmin: boolean;
};

type CsxProject = {
  id: number;
  accountId: number;
  name: string;
  status: number;
  exportToDatamart: boolean;
  roleId: number;
};

type CsxAuthResponse = {
  user: CsxUser;
  projects: CsxProject[];
  accounts: number[];
};

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Contentsquare SSO',
      credentials: {
        exchangeToken: { type: 'text' },
      },
      async authorize(credentials, _req) {
        const token = credentials?.exchangeToken;
        const CS_WEBAPI = process.env.NEXT_PUBLIC_CS_WEBAPI;

        if (!token || !CS_WEBAPI) return null;

        try {
          const res = await fetch(`${CS_WEBAPI}/v2/auth/exchange/jwt/${token}`, {
            method: 'POST',
            headers: {
              accept: 'application/json',
              'content-type': 'application/json',
            },
            body: '{}',
            credentials: 'include',
          });

          if (!res.ok) return null;

          const authData: CsxAuthResponse = await res.json();

          return {
            ...authData.user,
            id: String(authData.user.id), // ✅ Fix type mismatch here
            projects: authData.projects,
            accounts: authData.accounts,
          };
        } catch (err) {
          console.error('[SSO AUTH ERROR]', err);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const {
          id,
          email,
          firstname,
          lastname,
          jobTitle,
          position,
          username,
          roles,
          accessCustomers,
          gdprVersion,
          locale,
          timezoneId,
          type,
          consoleAdmin,
          projects,
          accounts,
        } = user as unknown as CsxUser & {
          projects?: CsxProject[];
          accounts?: number[];
        };

        token.user = {
          id,
          email,
          jobTitle,
          position,
          firstname,
          lastname,
          username,
          roles,
          accessCustomers,
          gdprVersion,
          locale,
          timezoneId,
          type,
          consoleAdmin,
        };

        token.projects = projects;
        token.accounts = accounts;
      }

      return token;
    },

    async session({ session, token }) {
      session.user = token.user as Session['user'];
      (session as any).projects = token.projects;
      (session as any).accounts = token.accounts;
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
