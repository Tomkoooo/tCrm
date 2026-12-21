import { connectDB, Employee, LogisticsJob, type ILogisticsJob } from '@crm/db-core';
import type { TaskRef } from '@crm/core';

/**
 * The jobs waiting on the user (Teendőim): scheduled or picked-up jobs their employee record is
 * assigned to, due at the pickup and then at the return.
 */
export async function listMyLogisticsAssignments(userId: string): Promise<TaskRef[]> {
  await connectDB();
  const mine = await Employee.find({ userId, isActive: true }).distinct('_id');
  if (mine.length === 0) return [];
  const jobs = await LogisticsJob.find({
    status: { $in: ['scheduled', 'picked_up'] },
    $or: [
      { pickupEmployeeId: { $in: mine } },
      { dropoffEmployeeId: { $in: mine } },
      { crewEmployeeIds: { $in: mine } },
    ],
  })
    .select('reference eventName status pickupAt returnAt')
    .sort({ pickupAt: 1 })
    .limit(50)
    .lean<ILogisticsJob[]>()
    .exec();

  return jobs.map((j) => {
    const out = j.status === 'picked_up';
    const due = out ? j.returnAt : j.pickupAt;
    return {
      module: 'logistics',
      entityType: 'job',
      entityId: String(j._id),
      title: j.eventName,
      status: out ? 'Visszahozásra vár' : 'Átvételre vár',
      url: `/logistics/jobs/${String(j._id)}`,
      dueDate: due?.toISOString(),
      contextLabel: j.reference,
    };
  });
}
