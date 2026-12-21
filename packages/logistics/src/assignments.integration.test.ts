import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createTestMongo } from '@crm/test-utils/mongo-memory';
import { connectDB, Employee, LogisticsJob } from '@crm/db-core';
import { listMyLogisticsAssignments } from './assignments';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await createTestMongo();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB_NAME = 'logistics-assignments';
  await connectDB();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('listMyLogisticsAssignments', () => {
  it('lists the open jobs of the user’s employee, due at pickup, then at return', async () => {
    const userId = new mongoose.Types.ObjectId();
    const me = await Employee.create({
      companyId: new mongoose.Types.ObjectId(),
      name: 'Sofőr',
      userId,
    });
    const job = (reference: string, status: string, extra: object) =>
      LogisticsJob.create({
        reference,
        eventName: reference,
        siteAddress: 'Budapest',
        status,
        createdBy: userId,
        pickupAt: new Date('2026-12-28T08:00:00Z'),
        returnAt: new Date('2026-12-29T18:00:00Z'),
        ...extra,
      });
    await job('A', 'scheduled', { pickupEmployeeId: me._id });
    await job('B', 'picked_up', { crewEmployeeIds: [me._id] });
    await job('C', 'completed', { dropoffEmployeeId: me._id });
    await job('D', 'scheduled', {});

    const items = await listMyLogisticsAssignments(String(userId));
    expect(items.map((t) => [t.title, t.status, t.dueDate]).sort()).toEqual([
      ['A', 'Átvételre vár', '2026-12-28T08:00:00.000Z'],
      ['B', 'Visszahozásra vár', '2026-12-29T18:00:00.000Z'],
    ]);
    expect(await listMyLogisticsAssignments(String(new mongoose.Types.ObjectId()))).toEqual([]);
  });
});
