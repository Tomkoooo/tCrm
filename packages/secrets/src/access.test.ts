import { describe, expect, it } from 'vitest';
import { canWriteSecretProject } from './access';

const user = { id: 'u1', permissions: ['secrets:read', 'secrets:write'], roleIds: ['r1'] };
const project = {
  createdBy: 'owner',
  allowedUsers: ['u1'],
  allowedRoles: [] as string[],
  readOnlyUsers: [] as string[],
  readOnlyRoles: [] as string[],
};

describe('canWriteSecretProject', () => {
  it('lets a share edit unless it is read-only (existing shares keep editing)', () => {
    expect(canWriteSecretProject(user, project)).toBe(true);
    expect(canWriteSecretProject(user, { ...project, readOnlyUsers: ['u1'] })).toBe(false);
  });

  it('adds grants up: an editing role beats a read-only personal share', () => {
    expect(
      canWriteSecretProject(user, { ...project, readOnlyUsers: ['u1'], allowedRoles: ['r1'] })
    ).toBe(true);
  });

  it('needs the write permission and some access', () => {
    expect(canWriteSecretProject({ ...user, permissions: ['secrets:read'] }, project)).toBe(false);
    expect(canWriteSecretProject({ ...user, id: 'u2' }, project)).toBe(false);
  });
});
