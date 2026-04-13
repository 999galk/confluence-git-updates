// types/next-auth.d.ts
import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: AppUser | null;
    projects: Project[];
    accounts: number[];
  }

  interface AppUser {
    id: number;
    email: string;
    jobTitle?: string;
    position?: string;
    firstname?: string;
    lastname?: string;
    username: string;
    roles: string[];
    accessCustomers?: number[];
    gdprVersion?: string | null;
    locale?: string;
    timezoneId?: string;
    type: string;
    consoleAdmin?: boolean;
  }

  interface Project {
    id: number;
    accountId: number;
    name: string;
    status: number;
    exportToDatamart: boolean;
    roleId: number;
  }
}
