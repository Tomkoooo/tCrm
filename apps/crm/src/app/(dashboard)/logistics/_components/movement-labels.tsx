import type { MovementStatus, MovementType } from '@crm/db-core';
import { Badge } from '@crm/ui';
import {
  MOVEMENT_STATUS_LABELS,
  MOVEMENT_STATUS_TONES,
  MOVEMENT_TYPE_LABELS,
} from '@/lib/table/tones';

export function MovementTypeLabel({ type }: { type: MovementType }) {
  return <span>{MOVEMENT_TYPE_LABELS[type] ?? type}</span>;
}

export function MovementStatusLabel({ status }: { status: MovementStatus }) {
  return (
    <Badge variant={MOVEMENT_STATUS_TONES[status] ?? 'neutral'}>
      {MOVEMENT_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}
