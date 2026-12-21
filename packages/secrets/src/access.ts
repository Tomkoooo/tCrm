export type SecretAccessUser = {
  id: string;
  permissions: string[];
  roleIds: string[];
};

type SecretProjectAccessFields = {
  createdBy: { toString(): string } | string;
  allowedUsers: Array<{ toString(): string } | string>;
  allowedRoles: Array<{ toString(): string } | string>;
  readOnlyUsers?: Array<{ toString(): string } | string>;
  readOnlyRoles?: Array<{ toString(): string } | string>;
};

function hasPermission(user: SecretAccessUser, key: string): boolean {
  return user.permissions.includes(key);
}

export function canManageAllSecrets(user: SecretAccessUser): boolean {
  return hasPermission(user, 'secrets:manage');
}

export function canReadSecretProject(
  user: SecretAccessUser,
  project: Pick<SecretProjectAccessFields, 'createdBy' | 'allowedUsers' | 'allowedRoles'>
): boolean {
  if (!hasPermission(user, 'secrets:read')) return false;
  if (canManageAllSecrets(user)) return true;

  const userId = user.id;
  if (project.createdBy.toString() === userId) return true;

  if (project.allowedUsers.some((id) => id.toString() === userId)) return true;

  const roleSet = new Set(user.roleIds);
  if (project.allowedRoles.some((id) => roleSet.has(id.toString()))) return true;

  return false;
}

/**
 * Write needs `secrets:write` and a grant that is not read-only. Grants add up: a read-only
 * personal share does not take away what an editing role share gives.
 */
export function canWriteSecretProject(
  user: SecretAccessUser,
  project: Pick<
    SecretProjectAccessFields,
    'createdBy' | 'allowedUsers' | 'allowedRoles' | 'readOnlyUsers' | 'readOnlyRoles'
  >
): boolean {
  if (!hasPermission(user, 'secrets:write')) return false;
  if (!canReadSecretProject(user, project)) return canManageAllSecrets(user);
  if (canManageAllSecrets(user) || project.createdBy.toString() === user.id) return true;

  const editing = (
    allowed: SecretProjectAccessFields['allowedUsers'],
    readOnly: SecretProjectAccessFields['allowedUsers'] | undefined,
    mine: (id: string) => boolean
  ) => {
    const blocked = new Set((readOnly ?? []).map(String));
    return allowed.some((id) => mine(id.toString()) && !blocked.has(id.toString()));
  };

  return (
    editing(project.allowedUsers, project.readOnlyUsers, (id) => id === user.id) ||
    editing(project.allowedRoles, project.readOnlyRoles, (id) => user.roleIds.includes(id))
  );
}

export function canDeleteSecretProject(
  user: SecretAccessUser,
  project: Pick<SecretProjectAccessFields, 'createdBy'>
): boolean {
  if (!hasPermission(user, 'secrets:delete')) return false;
  if (canManageAllSecrets(user)) return true;
  return project.createdBy.toString() === user.id;
}

export function canManageSecretProjectAccess(
  user: SecretAccessUser,
  project: Pick<SecretProjectAccessFields, 'createdBy'>
): boolean {
  if (canManageAllSecrets(user)) return true;
  return hasPermission(user, 'secrets:write') && project.createdBy.toString() === user.id;
}

export function buildSecretProjectListFilter(user: SecretAccessUser): Record<string, unknown> {
  if (canManageAllSecrets(user)) {
    return {};
  }

  const userId = user.id;
  const roleIds = user.roleIds.filter((id) => /^[a-f\d]{24}$/i.test(id));

  const or: Record<string, unknown>[] = [{ createdBy: userId }];

  if (roleIds.length > 0) {
    or.push({ allowedRoles: { $in: roleIds } });
  }
  or.push({ allowedUsers: userId });

  return { $or: or };
}

export function toSecretAccessUser(
  sessionUser: { id: string; permissions: string[] },
  roleIds: Array<{ toString(): string } | string>
): SecretAccessUser {
  return {
    id: sessionUser.id,
    permissions: sessionUser.permissions,
    roleIds: roleIds.map((id) => id.toString()),
  };
}
