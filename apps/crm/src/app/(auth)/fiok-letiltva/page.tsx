import { SignOutButton } from './sign-out-button';

/**
 * Where `requireAuth` sends a session whose account has been deactivated since it signed in.
 * No auth check here on purpose — that would send it straight back. Signing out clears the
 * cookie the middleware still trusts.
 */
export default function InactiveAccountPage() {
  return (
    <div className="flex flex-col gap-4 text-center">
      <h1 className="text-2xl font-semibold">A fiókod le van tiltva</h1>
      <p className="text-muted-foreground text-sm">
        Ezzel a fiókkal már nem lehet belépni a rendszerbe. Ha szerinted ez tévedés, keresd a
        rendszergazdát.
      </p>
      <SignOutButton />
    </div>
  );
}
