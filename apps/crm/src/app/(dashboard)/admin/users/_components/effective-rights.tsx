'use client';

import { PermissionGroupSections } from '@/components/admin/permission-group-sections';
import { groupPermissions } from './group-permissions';
import type { RolePreviewPermission, RolePreviewRole } from './role-preview';

/** What the ticked roles and direct grants add up to, listed by module. */
export function EffectiveRights({
  roles,
  permissions,
  roleIds,
  directKeys,
}: {
  roles: RolePreviewRole[];
  permissions: RolePreviewPermission[];
  roleIds: string[];
  directKeys: string[];
}) {
  const fromRoles = new Map<string, string[]>();
  for (const role of roles) {
    if (!roleIds.includes(role.id)) continue;
    for (const key of role.permissionKeys) {
      fromRoles.set(key, [...(fromRoles.get(key) ?? []), role.name]);
    }
  }
  const effective = permissions.filter((p) => fromRoles.has(p.key) || directKeys.includes(p.key));
  const extra = effective.filter((p) => !fromRoles.has(p.key)).length;

  return (
    <div className="bg-muted/40 flex flex-col gap-2 rounded-md border px-4 py-3">
      <p className="text-sm font-medium">
        Hatályos jogok: {effective.length} ({effective.length - extra} szerepkörből, {extra} egyedi
        többlet)
      </p>
      <p className="text-muted-foreground text-xs">
        Egyedi joggal csak hozzáadni lehet, elvenni nem: amit egy szerepkör ad, az a szerepkörrel
        együtt jár.
      </p>
      <PermissionGroupSections
        grouped={groupPermissions(effective)}
        renderPermission={(perm) => (
          <div key={perm.key} className="flex flex-wrap items-baseline gap-x-2 py-1 text-sm">
            <span>{perm.label}</span>
            <span className="text-muted-foreground text-xs">
              {fromRoles.get(perm.key)?.join(', ') ?? 'egyedi'}
            </span>
          </div>
        )}
      />
    </div>
  );
}
