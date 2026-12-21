import { describe, expect, it, vi } from 'vitest';

const auth = vi.fn();
vi.mock('./auth-instance', () => ({ auth: () => auth() }));
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
  notFound: () => {
    throw new Error('notFound');
  },
}));

const { getCurrentUser, hasPermission, requireAuth, requirePermission } = await import('./session');

const session = (active: boolean) => ({
  user: { id: 'u1', email: 'a@test.local', name: 'A', permissions: ['x:read'], active },
});

describe('session of a deactivated account', () => {
  it('is no current user and holds no permission', async () => {
    auth.mockResolvedValue(session(false));
    expect(await getCurrentUser()).toBeNull();
    expect(await hasPermission('x:read')).toBe(false);
  });

  it('is sent to the disabled-account page, not to login', async () => {
    auth.mockResolvedValue(session(false));
    await expect(requireAuth()).rejects.toThrow('redirect:/fiok-letiltva');
    await expect(requirePermission('x:read')).rejects.toThrow('redirect:/fiok-letiltva');
  });
});

describe('session of an active account', () => {
  it('passes, and a missing session goes to login', async () => {
    auth.mockResolvedValue(session(true));
    expect((await requirePermission('x:read')).id).toBe('u1');

    auth.mockResolvedValue(null);
    await expect(requireAuth()).rejects.toThrow('redirect:/login');
  });
});
