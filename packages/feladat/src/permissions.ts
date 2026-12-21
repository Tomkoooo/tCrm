import type { PermissionModule } from '@crm/rbac';
import { FELADAT_PERMISSIONS } from './constants';

/** Own tasks need no key; this one only adds the read-only view of everyone's tasks. */
export const feladatPermissions: PermissionModule = {
  moduleKey: 'feladat',
  permissions: [
    {
      key: FELADAT_PERMISSIONS.read,
      label: 'Mindenki feladatai',
      group: 'feladat',
      description: 'Mindenki feladatainak és a kimutatásnak a megtekintése (csak olvasás)',
      isSystem: true,
    },
  ],
};
