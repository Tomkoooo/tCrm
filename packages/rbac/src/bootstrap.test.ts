import { describe, expect, it, vi } from 'vitest';

const connectDB = vi.fn();
vi.mock('@crm/db-core', () => ({
  connectDB: () => connectDB(),
  Permission: {},
  Role: {
    findOne: () => ({ exec: async () => null }),
    create: vi.fn(),
  },
}));

const { ensurePermissionsSyncedOnce } = await import('./bootstrap');

describe('ensurePermissionsSyncedOnce', () => {
  it('retries after a failure, then runs once for concurrent callers', async () => {
    connectDB.mockRejectedValueOnce(new Error('down'));
    await expect(ensurePermissionsSyncedOnce()).rejects.toThrow('down');
    await Promise.all([ensurePermissionsSyncedOnce(), ensurePermissionsSyncedOnce()]);
    await ensurePermissionsSyncedOnce();
    expect(connectDB).toHaveBeenCalledTimes(2);
  });
});
