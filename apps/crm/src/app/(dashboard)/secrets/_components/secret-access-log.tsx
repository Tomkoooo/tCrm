'use client';

import { SECRET_ACCESS_ACTION_LABELS, type SecretAccessLogEntry } from '@crm/secrets/client';
import { DataTable, type BadgeTone, type ColumnDef, type DataTableQuery } from '@crm/ui';

type Row = {
  _id: string;
  at: Date;
  userName: string;
  action: string;
  itemKey: string;
};

const tones: Record<string, BadgeTone> = {
  reveal: 'info',
  copy: 'info',
  system: 'info',
  share: 'warning',
  delete: 'danger',
  create: 'neutral',
  update: 'neutral',
};

const defaultQuery: DataTableQuery = { page: 1, pageSize: 25, sort: '-at' };

const columns: Array<ColumnDef<Row>> = [
  { key: 'at', label: 'Időpont', type: 'date', sortable: true },
  { key: 'userName', label: 'Ki', type: 'string', sortable: true, searchable: true },
  {
    key: 'action',
    label: 'Művelet',
    type: 'enum',
    badgeTones: tones,
    sortable: true,
    enumValues: Object.entries(SECRET_ACCESS_ACTION_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
  },
  { key: 'itemKey', label: 'Kulcs', type: 'string', sortable: true, searchable: true },
];

export function SecretAccessLogTable({
  projectId,
  entries,
}: {
  projectId: string;
  entries: SecretAccessLogEntry[];
}) {
  const data: Row[] = entries.map((e) => ({
    _id: e.id,
    at: e.at,
    userName: e.userName,
    action: e.action,
    itemKey: e.itemKey ?? '—',
  }));

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold">Hozzáférési napló</h2>
      <DataTable<Row>
        mode="client"
        tableId="secrets-access-log"
        data={data}
        columns={columns}
        query={defaultQuery}
        total={data.length}
        basePath={`/secrets/${projectId}`}
        emptyMessage="Még nincs bejegyzés."
        variant="compact"
      />
    </section>
  );
}
