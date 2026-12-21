import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createTestMongo } from '@crm/test-utils/mongo-memory';
import { connectDB, Employee, TimeOff } from '@crm/db-core';
import { listMyHrAssignments } from './assignments';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await createTestMongo();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB_NAME = 'hr-assignments';
  await connectDB();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('listMyHrAssignments', () => {
  it('lists others’ pending leave to approvers only, never their own', async () => {
    const companyId = new mongoose.Types.ObjectId();
    const approverId = new mongoose.Types.ObjectId();
    const approver = await Employee.create({ companyId, name: 'Vezető', userId: approverId });
    const colleague = await Employee.create({ companyId, name: 'Kolléga' });
    const base = {
      companyId,
      type: 'leave' as const,
      start: new Date('2026-12-28T00:00:00Z'),
      end: new Date('2026-12-30T00:00:00Z'),
    };
    await TimeOff.create({ ...base, employeeId: colleague._id, status: 'pending' });
    await TimeOff.create({ ...base, employeeId: colleague._id, status: 'approved' });
    await TimeOff.create({ ...base, employeeId: approver._id, status: 'pending' });

    const items = await listMyHrAssignments(String(approverId), ['hr:approve']);
    expect(items.map((t) => t.title)).toEqual(['Szabadság kérelem: Kolléga']);
    expect(await listMyHrAssignments(String(approverId), ['hr:read'])).toEqual([]);
  });
});
