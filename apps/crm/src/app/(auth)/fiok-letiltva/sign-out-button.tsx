'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@crm/ui';

export function SignOutButton() {
  return (
    <Button onClick={() => signOut({ callbackUrl: '/login' })} className="w-full">
      Kijelentkezés
    </Button>
  );
}
