'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { cn } from '@crm/lib';
import { PermissionGroupSections } from '@/components/admin/permission-group-sections';
import { groupPermissions } from './group-permissions';

export type RolePreviewRole = {
  id: string;
  key: string;
  name: string;
  /** Keys the role grants. */
  permissionKeys: string[];
  /** Active users who currently hold the role. */
  activeMemberCount: number;
};

export type RolePreviewPermission = { key: string; label: string; group: string };

/**
 * What a role grants, right where it is assigned: a one-line summary that expands to the role's
 * permissions grouped by module, plus a link to the role on the permissions page. `directKeys`
 * marks the rights the user also has as a direct grant.
 */
export function RolePreview({
  role,
  permissions,
  directKeys,
  className,
}: {
  role: RolePreviewRole;
  permissions: RolePreviewPermission[];
  directKeys?: string[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const keys = new Set(role.permissionKeys);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
      >
        <ChevronDownIcon className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
        {keys.size} jog · {role.activeMemberCount} aktív felhasználó
      </button>
      {open && (
        <div className="mt-2 flex flex-col gap-2">
          {keys.size === 0 ? (
            <p className="text-muted-foreground text-xs">Ez a szerepkör jelenleg nem ad jogot.</p>
          ) : (
            <PermissionGroupSections
              grouped={groupPermissions(permissions.filter((p) => keys.has(p.key)))}
              renderPermission={(perm) => (
                <div key={perm.key} className="flex flex-wrap items-baseline gap-x-2 py-1 text-sm">
                  <span>{perm.label}</span>
                  <span className="text-muted-foreground font-mono text-xs">{perm.key}</span>
                  {directKeys?.includes(perm.key) && (
                    <span className="text-muted-foreground text-xs">(egyedileg is megvan)</span>
                  )}
                </div>
              )}
            />
          )}
          <Link
            href={`/admin/permissions#role-${role.key}`}
            className="w-fit text-xs underline"
            target="_blank"
          >
            Szerepkör megnyitása
          </Link>
        </div>
      )}
    </div>
  );
}
