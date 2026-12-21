import {
  registerPermissionModule,
  ensurePermissionsSyncedOnce,
  ensurePermissionsSynced,
  getRegisteredModules,
} from '@crm/rbac';
import { enginePermissions } from '@crm/admin';
import { secretsPermissions } from '@crm/secrets/permissions';
import { mediaPermissions } from '@crm/media';
import { inventoryPermissions } from '@crm/inventory/permissions';
import { logisticsPermissions } from '@crm/logistics/permissions';
import { hrPermissions } from '@crm/hr/permissions';
import { feladatPermissions } from '@crm/feladat/permissions';
import { jelzesPermissions } from '@crm/jelzes';

[
  enginePermissions,
  mediaPermissions,
  inventoryPermissions,
  logisticsPermissions,
  hrPermissions,
  secretsPermissions,
  feladatPermissions,
  jelzesPermissions,
].forEach(registerPermissionModule);

export { ensurePermissionsSyncedOnce as ensureRbacBootstrapped };

/** Force a re-sync regardless of the once-per-process guard (admin "sync now" action). */
export async function resyncRbac(): Promise<void> {
  await ensurePermissionsSynced(getRegisteredModules());
}
