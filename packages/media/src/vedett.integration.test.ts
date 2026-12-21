import { createTestMongo } from '@crm/test-utils';
import { connectDB, Media } from '@crm/db-core';
import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  canViewVedettMedia,
  clearVedettMediaResolvers,
  registerVedettMediaResolver,
} from './access';
import {
  filterCsatolhatoVedettMedia,
  getNyilvanosMediaById,
  listMedia,
  syncMediaUsage,
  uploadFileToMedia,
} from './service';

let mongo: MongoMemoryServer;
const owner = new mongoose.Types.ObjectId().toString();
const stranger = new mongoose.Types.ObjectId().toString();
const bytes = Buffer.from('secret attachment');

beforeAll(async () => {
  mongo = await createTestMongo();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB_NAME = 'vedett-test';
  await connectDB();
  await Media.init();
});

afterAll(async () => {
  clearVedettMediaResolvers();
  await mongoose.disconnect();
  await mongo.stop();
});

describe('protected media', () => {
  it('stays apart from a public copy and out of the library', async () => {
    const open = await uploadFileToMedia(bytes, { filename: 'a.pdf' });
    const closed = await uploadFileToMedia(bytes, {
      filename: 'a.pdf',
      hozzaferes: 'vedett',
      feltoltoId: owner,
    });
    expect(closed.id).not.toBe(open.id);
    expect((await listMedia({})).items.map((i) => i.id)).toEqual([open.id]);
    expect(await getNyilvanosMediaById(closed.id)).toBeNull();
  });

  it('can be attached only by who uploaded it, and seen only through a resolver', async () => {
    const { id } = await uploadFileToMedia(bytes, {
      filename: 'a.pdf',
      hozzaferes: 'vedett',
      feltoltoId: owner,
    });
    expect(await filterCsatolhatoVedettMedia([id], stranger)).toEqual([]);
    expect(await filterCsatolhatoVedettMedia([id], owner)).toEqual([id]);

    const entityId = new mongoose.Types.ObjectId().toString();
    await syncMediaUsage({
      entityType: 'ticket',
      entityId,
      previousMediaIds: [],
      nextMediaIds: [id],
    });
    const media = (await Media.findById(id).lean())!;
    const viewer = { userId: stranger, permissions: [] };
    expect(await canViewVedettMedia(media, viewer)).toBe(false);
    registerVedettMediaResolver('ticket', {
      canView: async (v) => v.userId === owner,
      canUpload: async () => false,
    });
    expect(await canViewVedettMedia(media, viewer)).toBe(false);
    expect(await canViewVedettMedia(media, { userId: owner, permissions: [] })).toBe(true);
  });
});
