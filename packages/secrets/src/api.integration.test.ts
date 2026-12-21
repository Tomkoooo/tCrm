import { createTestMongo } from '@crm/test-utils';
import { connectDB, User } from '@crm/db-core';
import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as api from './api';
import { SecretAccessLog } from './models/SecretAccessLog';
import { SecretProject } from './models/SecretProject';
import { rotateSecrets } from './rotate';
import { logSystemSecretUse, systemSecretValueByName } from './system';
import {
  authenticateWebhook,
  claimWebhookDelivery,
  releaseWebhookDelivery,
  webhookSignature,
} from './webhook';

const id = () => new mongoose.Types.ObjectId().toString();
const ALL = ['secrets:read', 'secrets:write', 'secrets:delete'];
const viewer = (over: Partial<api.SecretViewer> = {}): api.SecretViewer => ({
  id: id(),
  name: 'Teszt Elek',
  permissions: ALL,
  roleIds: [],
  ...over,
});
const item = (key: string, value: string) => ({ key, value, valueFormat: 'single' as const });

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await createTestMongo();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB_NAME = 'secrets-test';
  process.env.SECRETS_ENCRYPTION_KEY = 'test-master-secret-at-least-32-chars!!';
  await connectDB();
});

beforeEach(async () => {
  await Promise.all([SecretProject.deleteMany({}), SecretAccessLog.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

async function seed(owner: api.SecretViewer, key = 'api-key', value = 'hunter2') {
  const projectId = await api.createProject(owner, { name: 'Ügyfél' });
  await api.addItem(owner, projectId, item(key, value));
  const itemId = (await api.getProject(owner, projectId))!.items[0]!.id;
  return { projectId, itemId };
}

describe('facade', () => {
  it('never returns a value in a view, and logs every reveal and copy', async () => {
    const owner = viewer();
    const { projectId, itemId } = await seed(owner);
    expect(JSON.stringify(await api.getProject(owner, projectId))).not.toContain('v1:');

    expect(await api.reveal(owner, projectId, itemId, 'reveal')).toBe('hunter2');
    await api.reveal(owner, projectId, itemId, 'copy');
    const entries = await api.listAccessLog(owner, projectId);
    expect(entries.map((e) => e.action).sort()).toEqual(['copy', 'create', 'reveal']);
    expect(entries.every((e) => e.userName === 'Teszt Elek' && e.itemKey === 'api-key')).toBe(true);
  });

  it('hides a project from a stranger', async () => {
    const { projectId, itemId } = await seed(viewer());
    const stranger = viewer();
    expect(await api.getProject(stranger, projectId)).toBeNull();
    await expect(api.reveal(stranger, projectId, itemId, 'reveal')).rejects.toThrow(
      api.SecretsError
    );
    const list = await api.listProjects(stranger, {
      filter: {},
      sort: { name: 1 },
      skip: 0,
      limit: 10,
    });
    expect(list.total).toBe(0);
  });

  it('lets a read-only share read but not write, and hides the log from it', async () => {
    const owner = viewer();
    const { projectId, itemId } = await seed(owner);
    const user = await User.create({ email: 'olvaso@example.com', name: 'Olvasó' });
    const reader = viewer({ id: String(user._id) });
    await api.setSharing(owner, projectId, {
      allowedRoleIds: [],
      allowedUserIds: [reader.id],
      readOnlyRoleIds: [],
      readOnlyUserIds: [reader.id],
    });

    expect(await api.reveal(reader, projectId, itemId, 'reveal')).toBe('hunter2');
    expect((await api.getProject(reader, projectId))!.canWrite).toBe(false);
    await expect(api.addItem(reader, projectId, item('x', 'y'))).rejects.toThrow(api.SecretsError);
    await expect(api.listAccessLog(reader, projectId)).rejects.toThrow(api.SecretsError);
  });
});

describe('rotateSecrets', () => {
  it('rewrites under a new key only when applied', async () => {
    const owner = viewer();
    const { projectId, itemId } = await seed(owner);
    const before = process.env.SECRETS_ENCRYPTION_KEY!;
    process.env.SECRETS_ENCRYPTION_KEY = 'another-master-secret-32-characters!!!';
    process.env.SECRETS_ENCRYPTION_KEYS_OLD = before;
    try {
      expect(await rotateSecrets()).toMatchObject({ total: 1, outdated: 1, unreadable: [] });
      expect((await rotateSecrets({ apply: true })).outdated).toBe(1);
      delete process.env.SECRETS_ENCRYPTION_KEYS_OLD;
      expect((await rotateSecrets()).outdated).toBe(0);
      expect(await api.reveal(owner, projectId, itemId, 'reveal')).toBe('hunter2');
    } finally {
      process.env.SECRETS_ENCRYPTION_KEY = before;
      delete process.env.SECRETS_ENCRYPTION_KEYS_OLD;
    }
  });
});

describe('system access and webhooks', () => {
  it('reads by name, the oldest entry winning, and logs only when asked', async () => {
    await seed(viewer(), 'web:site-a', 'first');
    await seed(viewer(), 'web:site-a', 'second');
    expect(await systemSecretValueByName('web:site-a')).toBe('first');
    expect(await systemSecretValueByName('web:unknown')).toBeNull();
    expect(await SecretAccessLog.countDocuments({ action: 'system' })).toBe(0);
    await logSystemSecretUse('web:site-a', { id: 'web', name: 'Weboldal' });
    expect(await SecretAccessLog.countDocuments({ action: 'system' })).toBe(1);
  });

  it('accepts a signed, fresh call and logs no forged or stale one', async () => {
    await seed(viewer(), 'web:site-a', 'shared-hmac-secret');
    const now = 1_800_000_000;
    const body = '{"externalId":"1"}';
    const call = (signature: string, timestamp: number) =>
      authenticateWebhook({
        secretName: 'web:site-a',
        actor: { id: 'web', name: 'Weboldal' },
        rawBody: body,
        timestamp: String(timestamp),
        signature,
        nowSeconds: now,
      });
    const sign = (secret: string, ts: number) => webhookSignature(secret, ts, body);

    expect(await call(sign('wrong', now), now)).toEqual({ ok: false, status: 401 });
    expect(await call(sign('shared-hmac-secret', now - 301), now - 301)).toEqual({
      ok: false,
      status: 401,
    });
    expect(await SecretAccessLog.countDocuments({ action: 'system' })).toBe(0);
    expect(await call(sign('shared-hmac-secret', now), now)).toEqual({ ok: true });
    expect(await SecretAccessLog.countDocuments({ action: 'system' })).toBe(1);
  });

  it('claims a delivery once, until it is released', async () => {
    const claims = await Promise.all([
      claimWebhookDelivery('site-a', '1'),
      claimWebhookDelivery('site-a', '1'),
    ]);
    expect(claims.sort()).toEqual([false, true]);
    await releaseWebhookDelivery('site-a', '1');
    expect(await claimWebhookDelivery('site-a', '1')).toBe(true);
  });
});
