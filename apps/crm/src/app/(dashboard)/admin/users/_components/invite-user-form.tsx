'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button, Input, Label, Checkbox, Separator } from '@crm/ui';
import { PermissionGroupSections } from '@/components/admin/permission-group-sections';
import { inviteUserAction, type UserFormState } from '../actions';
import { EffectiveRights } from './effective-rights';
import { groupPermissions } from './group-permissions';
import { RolePreview, type RolePreviewRole } from './role-preview';

type RoleOption = RolePreviewRole & {
  isSystem: boolean;
};

type PermissionOption = {
  key: string;
  label: string;
  group: string;
};

export function InviteUserForm({
  roles,
  permissions,
}: {
  roles: RoleOption[];
  permissions: PermissionOption[];
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(inviteUserAction, {
    success: false,
  } satisfies UserFormState);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message);
      router.push('/admin/users');
    } else if (state?.message) {
      toast.error(state.message);
    }
  }, [state, router]);

  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [directKeys, setDirectKeys] = useState<string[]>([]);
  const groupedPermissions = groupPermissions(permissions);

  return (
    // Submitted by hand: a form `action` resets the form afterwards, which unticks the boxes.
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => action(formData));
      }}
      className="flex flex-col gap-8"
    >
      {/* Sent from state: a closed permission group unmounts its boxes, a disabled one sends nothing. */}
      {roleIds.map((id) => (
        <input key={id} type="hidden" name="roleIds" value={id} />
      ))}
      {directKeys.map((key) => (
        <input key={key} type="hidden" name="directPermissionKeys" value={key} />
      ))}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="invite-name">Név</Label>
          <Input id="invite-name" name="name" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="invite-email">E-mail</Label>
          <Input id="invite-email" name="email" type="email" required />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2 sm:max-w-xs">
          <Label htmlFor="expiresInDays">Link érvényessége (nap)</Label>
          <Input
            id="expiresInDays"
            name="expiresInDays"
            type="number"
            min={1}
            max={30}
            defaultValue={7}
          />
        </div>
      </div>

      <Separator />

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Szerepkörök</h2>
        <div className="border-border divide-y rounded-md border">
          {roles.map((role) => (
            <div key={role.id} className="hover:bg-muted/30 px-3 py-2">
              <label className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  value={role.id}
                  checked={roleIds.includes(role.id)}
                  onCheckedChange={(value) =>
                    setRoleIds((ids) =>
                      value === true ? [...ids, role.id] : ids.filter((id) => id !== role.id)
                    )
                  }
                />
                <span className="text-sm font-medium">{role.name}</span>
              </label>
              <RolePreview
                role={role}
                permissions={permissions}
                directKeys={directKeys}
                className="pl-7"
              />
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Közvetlen jogosultságok</h2>
        <PermissionGroupSections
          grouped={groupedPermissions}
          defaultOpen={false}
          renderPermission={(perm) => (
            <label
              key={perm.key}
              className="grid grid-cols-[auto_1fr] items-start gap-3 border-b py-2.5 last:border-0"
            >
              <Checkbox
                value={perm.key}
                checked={directKeys.includes(perm.key)}
                onCheckedChange={(value) =>
                  setDirectKeys((keys) =>
                    value === true ? [...keys, perm.key] : keys.filter((k) => k !== perm.key)
                  )
                }
                className="mt-0.5"
              />
              <span className="text-sm leading-snug">
                <span className="font-medium">{perm.label}</span>
              </span>
            </label>
          )}
        />
      </section>

      <EffectiveRights
        roles={roles}
        permissions={permissions}
        roleIds={roleIds}
        directKeys={directKeys}
      />

      <div className="flex justify-end border-t pt-4">
        <Button type="submit" loading={pending} disabled={pending} size="lg">
          {pending ? 'Küldés…' : 'Meghívó küldése'}
        </Button>
      </div>
    </form>
  );
}
