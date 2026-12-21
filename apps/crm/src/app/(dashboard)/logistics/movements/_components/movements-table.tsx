'use client';

import { bulkMovementsAction } from '../../bulk-actions';
import { DataTable } from '@crm/ui';
import type { ColumnDef, DataTableQuery } from '@crm/ui';

export type MovementRow = {
  _id: string;
  reference: string;
  type: string;
  status: string;
  lineCount: number;
  createdAt: Date;
};

export function MovementsTable({
  data,
  columns,
  query,
  total,
  canWrite,
}: {
  data: MovementRow[];
  columns: Array<ColumnDef<MovementRow>>;
  query: DataTableQuery;
  total: number;
  canWrite: boolean;
}) {
  return (
    <DataTable<MovementRow>
      bulkActions={
        canWrite
          ? [
              {
                key: 'confirm',
                label: 'Megerősítés',
                confirm: '{n} készletmozgás megerősítése? A készlet módosul.',
                run: (ids) => bulkMovementsAction(ids, 'confirm'),
              },
              {
                key: 'cancel',
                label: 'Elutasítás',
                confirm: '{n} készletmozgás elutasítása?',
                run: (ids) => bulkMovementsAction(ids, 'cancel'),
              },
            ]
          : undefined
      }
      tableId="logistics-movements"
      data={data}
      columns={columns}
      query={query}
      total={total}
      basePath="/logistics/movements"
      rowHref={(row) => `/logistics/movements/${row._id}`}
      emptyMessage="Még nincs készletmozgás."
    />
  );
}
