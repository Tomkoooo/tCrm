import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { createTestMongo } from '@crm/test-utils/mongo-memory';
import { connectDB, Permission, Role } from '@crm/db-core';
import { ensurePermissionsSynced } from './bootstrap';
import type { PermissionModule } from './types';

const viewer = (permissionKeys: string[]) => ({
  key: 'viewer',
  name: 'Viewer',
  permissionKeys,
  isSystem: true,
});

const permission = (key: string) => ({ key, label: key, group: key.split(':')[0]! });

const alpha: PermissionModule = {
  moduleKey: 'alpha',
  permissions: [permission('alpha:read'), permission('alpha:write')],
  roleTemplates: [viewer(['alpha:read'])],
};

const beta: PermissionModule = {
  moduleKey: 'beta',
  permissions: [permission('beta:read')],
  roleTemplates: [viewer(['beta:read'])],
};

async function keysOfRole(key: string): Promise<string[]> {
  const role = await Role.findOne({ key }).populate('permissionIds').exec();
  return (role?.permissionIds as unknown as Array<{ key: string }>).map((p) => p.key).sort();
}

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await createTestMongo();
  process.env.MONGODB_URI = mongo.getUri();
  await connectDB();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('ensurePermissionsSynced', () => {
  it('gives admin every key and merges viewer across modules', async () => {
    await ensurePermissionsSynced([alpha, beta]);

    expect(await keysOfRole('admin')).toEqual(['alpha:read', 'alpha:write', 'beta:read']);
    expect(await keysOfRole('viewer')).toEqual(['alpha:read', 'beta:read']);
  });

  it('adds a new key to admin on the next sync without duplicating anything', async () => {
    const extended = { ...beta, permissions: [...beta.permissions, permission('beta:write')] };
    await ensurePermissionsSynced([alpha, extended]);

    expect(await keysOfRole('admin')).toContain('beta:write');
    expect(await Permission.countDocuments()).toBe(4);
    expect(await Role.countDocuments()).toBe(2);
  });
});
