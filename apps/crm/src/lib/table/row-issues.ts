/** Rows of dated lists that need attention — pure functions, shown as tinted rows with an icon. */
import type { RowIssue } from '@crm/ui';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Warning window of an ordinary deadline, and of a document that takes time to renew. */
export const DEADLINE_WARNING_DAYS = 3;
export const EXPIRY_WARNING_DAYS = 30;

function daysLeft(due: Date | string, now: Date): number {
  return Math.ceil((new Date(due).getTime() - now.getTime()) / DAY_MS);
}

export function invitationIssues(
  row: { status: string; expiresAt: Date | string },
  now = new Date()
): RowIssue[] {
  if (row.status === 'expired') {
    return [{ tone: 'danger', message: 'A meghívó lejárt.', columnKey: 'expiresAt' }];
  }
  if (row.status !== 'pending') return [];
  const days = daysLeft(row.expiresAt, now);
  if (days > DEADLINE_WARNING_DAYS) return [];
  return [
    { tone: 'warning', message: `A meghívó ${days} napon belül lejár.`, columnKey: 'expiresAt' },
  ];
}

export function vehicleIssues(
  row: {
    isActive: boolean;
    registrationDueDate?: Date | string;
    insuranceDueDate?: Date | string;
  },
  now = new Date()
): RowIssue[] {
  if (!row.isActive) return [];
  const issues: RowIssue[] = [];
  for (const [columnKey, label, due] of [
    ['registrationDueDate', 'A műszaki vizsga', row.registrationDueDate],
    ['insuranceDueDate', 'A biztosítás', row.insuranceDueDate],
  ] as const) {
    if (!due) continue;
    const days = daysLeft(due, now);
    if (days < 0) issues.push({ tone: 'danger', message: `${label} lejárt.`, columnKey });
    else if (days <= EXPIRY_WARNING_DAYS) {
      issues.push({ tone: 'warning', message: `${label} ${days} napon belül lejár.`, columnKey });
    }
  }
  return issues;
}
