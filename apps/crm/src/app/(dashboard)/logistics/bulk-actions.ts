'use server';

/**
 * Bulk variants of the single-row actions: each row goes through the same action, so its
 * permission check, stock effect and revalidation are unchanged.
 */
import type { BulkActionResult } from '@crm/ui';
import { requirePermission } from '@crm/auth';
import { runBulk } from '@/lib/table/bulk';
import { cancelMovementAction, confirmMovementAction, releaseReservationAction } from './actions';
import { cancelJobAction } from './jobs/actions';

async function step(result: Promise<{ success: boolean; message?: string }>) {
  const r = await result;
  return { ok: r.success, message: r.message };
}

export async function bulkMovementsAction(
  ids: string[],
  operation: 'confirm' | 'cancel'
): Promise<BulkActionResult> {
  await requirePermission('logistics:write');
  const action = operation === 'confirm' ? confirmMovementAction : cancelMovementAction;
  return runBulk(ids, (id) => step(action(id)));
}

export async function bulkReservationsAction(
  ids: string[],
  reason: 'fulfilled' | 'cancelled'
): Promise<BulkActionResult> {
  await requirePermission('logistics:write');
  const to = reason === 'fulfilled' ? 'fulfilled' : 'cancelled';
  return runBulk(ids, (id) => step(releaseReservationAction(id, to)));
}

export async function bulkCancelJobsAction(ids: string[]): Promise<BulkActionResult> {
  await requirePermission('logistics:write');
  return runBulk(ids, (id) => step(cancelJobAction(id)));
}
