import { requirePermission } from '@crm/auth';
import { connectDB, User } from '@crm/db-core';
import { toSecretAccessUser, type SecretViewer } from '@crm/secrets';

/** The signed-in user as the Titoktár facade wants them; `null` when the account is gone. */
export async function requireSecretViewer(permission: string): Promise<SecretViewer | null> {
  const sessionUser = await requirePermission(permission);
  if (!sessionUser) return null;
  await connectDB();
  const dbUser = await User.findById(sessionUser.id).select('name email roleIds').lean().exec();
  if (!dbUser) return null;
  return {
    ...toSecretAccessUser(sessionUser, dbUser.roleIds ?? []),
    name: dbUser.name || dbUser.email,
  };
}
