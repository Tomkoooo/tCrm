import {
  connectDB,
  Employee,
  ScheduleChangeRequest,
  TimeOff,
  type IScheduleChangeRequest,
  type ITimeOff,
} from '@crm/db-core';
import type { TaskRef } from '@crm/core';
import { HR_APPROVE_PERMISSION_KEYS, HR_SCHEDULE_WRITE_PERMISSION_KEYS } from './permissions';

const LIMIT = 50;

/**
 * The HR items waiting on the user (Teendőim): requests they may decide. Their own requests are
 * not listed, someone else has to decide those.
 */
export async function listMyHrAssignments(
  userId: string,
  permissions: readonly string[]
): Promise<TaskRef[]> {
  const has = (keys: readonly string[]) => keys.some((k) => permissions.includes(k));
  const approves = has(HR_APPROVE_PERMISSION_KEYS);
  const schedules = has(HR_SCHEDULE_WRITE_PERMISSION_KEYS);
  if (!approves && !schedules) return [];
  await connectDB();

  const own = await Employee.find({ userId }).distinct('_id');
  const filter = { status: 'pending' as const, employeeId: { $nin: own } };
  const [timeOff, changes] = await Promise.all([
    approves ? TimeOff.find(filter).sort({ start: 1 }).limit(LIMIT).lean<ITimeOff[]>().exec() : [],
    schedules
      ? ScheduleChangeRequest.find(filter)
          .sort({ originalStart: 1 })
          .limit(LIMIT)
          .lean<IScheduleChangeRequest[]>()
          .exec()
      : [],
  ]);

  const people = await Employee.find({
    _id: { $in: [...timeOff, ...changes].map((r) => r.employeeId) },
  })
    .select('name')
    .lean()
    .exec();
  const name = new Map(people.map((p) => [String(p._id), p.name]));
  const who = (id: unknown) => name.get(String(id)) ?? 'Munkatárs';

  return [
    ...timeOff.map((r) => ({
      module: 'hr',
      entityType: 'timeoff',
      entityId: String(r._id),
      title: `${r.type === 'sick' ? 'Betegszabadság' : 'Szabadság'} kérelem: ${who(r.employeeId)}`,
      status: 'Jóváhagyásra vár',
      url: '/hr/leave',
      dueDate: r.start.toISOString(),
    })),
    ...changes.map((r) => ({
      module: 'hr',
      entityType: 'schedule-change',
      entityId: String(r._id),
      title: `Beosztásmódosítási kérés: ${who(r.employeeId)}`,
      status: 'Elbírálásra vár',
      url: '/hr/schedules',
      dueDate: r.originalStart.toISOString(),
    })),
  ];
}
