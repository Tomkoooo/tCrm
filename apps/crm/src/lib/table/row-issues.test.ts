import { describe, expect, it } from 'vitest';
import { invitationIssues, vehicleIssues } from './row-issues';

const now = new Date('2026-12-01T12:00:00Z');
const inDays = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

describe('invitationIssues', () => {
  it('flags expired and soon expiring pending invitations only', () => {
    expect(invitationIssues({ status: 'expired', expiresAt: inDays(-1) }, now)[0]?.tone).toBe(
      'danger'
    );
    expect(invitationIssues({ status: 'pending', expiresAt: inDays(2) }, now)[0]?.tone).toBe(
      'warning'
    );
    expect(invitationIssues({ status: 'pending', expiresAt: inDays(10) }, now)).toEqual([]);
    expect(invitationIssues({ status: 'used', expiresAt: inDays(-1) }, now)).toEqual([]);
  });
});

describe('vehicleIssues', () => {
  it('flags expired and soon expiring documents of active vehicles', () => {
    const issues = vehicleIssues(
      { isActive: true, registrationDueDate: inDays(-2), insuranceDueDate: inDays(20) },
      now
    );
    expect(issues.map((i) => [i.tone, i.columnKey])).toEqual([
      ['danger', 'registrationDueDate'],
      ['warning', 'insuranceDueDate'],
    ]);
  });

  it('ignores inactive vehicles, missing and far away dates', () => {
    expect(vehicleIssues({ isActive: false, registrationDueDate: inDays(-2) }, now)).toEqual([]);
    expect(vehicleIssues({ isActive: true, insuranceDueDate: inDays(90) }, now)).toEqual([]);
    expect(vehicleIssues({ isActive: true }, now)).toEqual([]);
  });
});
