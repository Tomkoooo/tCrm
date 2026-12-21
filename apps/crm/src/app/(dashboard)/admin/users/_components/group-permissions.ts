export function groupPermissions<T extends { group: string }>(permissions: T[]) {
  const grouped: Record<string, T[]> = {};
  for (const permission of permissions) {
    (grouped[permission.group] ??= []).push(permission);
  }
  return grouped;
}
