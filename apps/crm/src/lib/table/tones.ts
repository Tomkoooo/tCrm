/**
 * Status labels and tones of the lists. The five tones mean the same everywhere:
 * danger = expired / failed / rejected, warning = due soon or needs attention,
 * success = done / fine, info = in progress / open, neutral = closed, draft or no data.
 */
import type { BadgeTone } from '@crm/ui';
import type { JobStatus, MovementStatus, MovementType, ReservationStatus } from '@crm/db-core';

/** `*_LABELS` record → the `enumValues` of a column. */
export function enumValues(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  grn: 'Bevételezés',
  pick: 'Kiadás',
  transfer: 'Raktárközi',
  return: 'Visszáru',
  adjustment: 'Korrekció',
};

export const MOVEMENT_STATUS_LABELS: Record<MovementStatus, string> = {
  draft: 'Tervezet',
  confirmed: 'Megerősítve',
  cancelled: 'Elutasítva',
};

export const MOVEMENT_STATUS_TONES: Record<MovementStatus, BadgeTone> = {
  draft: 'neutral',
  confirmed: 'success',
  cancelled: 'danger',
};

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  active: 'Aktív',
  released: 'Feloldva',
  fulfilled: 'Teljesítve',
  cancelled: 'Törölve',
};

export const RESERVATION_STATUS_TONES: Record<ReservationStatus, BadgeTone> = {
  active: 'info',
  released: 'neutral',
  fulfilled: 'success',
  cancelled: 'danger',
};

export const JOB_STATUS_TONES: Record<JobStatus, BadgeTone> = {
  draft: 'neutral',
  scheduled: 'info',
  picked_up: 'info',
  completed: 'success',
  cancelled: 'danger',
};

export type InvitationStatus = 'pending' | 'used' | 'expired';

export const INVITATION_STATUS_LABELS: Record<InvitationStatus, string> = {
  pending: 'Függőben',
  used: 'Felhasználva',
  expired: 'Lejárt',
};

export const INVITATION_STATUS_TONES: Record<InvitationStatus, BadgeTone> = {
  pending: 'info',
  used: 'success',
  expired: 'danger',
};

export const SCHEDULE_PLAN_STATUS_TONES: Record<'Piszkozat' | 'Kiküldve', BadgeTone> = {
  Piszkozat: 'neutral',
  Kiküldve: 'success',
};

/** Yes / no columns that carry a state (active, has a login). */
export const YES_NO_VALUES = [
  { value: 'true', label: 'Igen' },
  { value: 'false', label: 'Nem' },
];

export const YES_NO_TONES: Record<string, BadgeTone> = { true: 'success', false: 'neutral' };
