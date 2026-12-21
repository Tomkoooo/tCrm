import { Badge } from '@crm/ui';
import type { ReservationStatus } from '@crm/db-core';
import { RESERVATION_STATUS_LABELS, RESERVATION_STATUS_TONES } from '@/lib/table/tones';

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return (
    <Badge variant={RESERVATION_STATUS_TONES[status] ?? 'neutral'}>
      {RESERVATION_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}
