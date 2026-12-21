import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      permissions: string[];
      /** `false` once the account is deactivated (or deleted). */
      active?: boolean;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    permissions?: string[];
  }
}

export {};
