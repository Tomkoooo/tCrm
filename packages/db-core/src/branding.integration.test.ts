import { createTestMongo } from '@crm/test-utils';
import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getBranding, getCompanyData, updateBranding } from './branding';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await createTestMongo();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB_NAME = 'branding-test';
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('company data in branding', () => {
  it('stores it, keeps it out of the public branding, and clears a field on empty', async () => {
    await updateBranding({ cegNev: 'Példa Kft.', cegIban: 'HU00 0000' });
    expect(await getCompanyData()).toEqual({ cegNev: 'Példa Kft.', cegIban: 'HU00 0000' });
    expect(await getBranding()).not.toHaveProperty('cegIban');

    await updateBranding({ cegIban: '' });
    expect(await getCompanyData()).toEqual({ cegNev: 'Példa Kft.' });
  });
});
