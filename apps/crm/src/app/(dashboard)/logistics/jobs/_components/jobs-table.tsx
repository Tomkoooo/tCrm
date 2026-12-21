'use client';

import { bulkCancelJobsAction } from '../../bulk-actions';
import { JOB_STATUS_TONES, enumValues } from '@/lib/table/tones';
import { DataTable } from '@crm/ui';
import { Badge } from '@crm/ui';
import type { ColumnDef, DataTableQuery } from '@crm/ui';
import { JOB_STATUS_LABELS } from './job-status-labels';
import type { JobStatus } from '@crm/db-core';

export type JobRow = {
  _id: string;
  reference: string;
  eventName: string;
  siteAddress: string;
  status: JobStatus;
  pickupEmployeeName?: string;
  dropoffEmployeeName?: string;
  createdAt: Date;
  kitOverride?: boolean;
};

const columns: Array<ColumnDef<JobRow>> = [
  {
    key: 'reference',
    label: 'Hivatkozás',
    type: 'string',
    sortable: true,
    filterable: true,
    searchable: true,
  },
  {
    key: 'eventName',
    label: 'Esemény',
    type: 'string',
    sortable: true,
    filterable: true,
    searchable: true,
  },
  {
    key: 'siteAddress',
    label: 'Helyszín',
    type: 'string',
    sortable: true,
    filterable: true,
    searchable: true,
  },
  {
    key: 'status',
    label: 'Állapot',
    type: 'enum',
    sortable: true,
    filterable: true,
    enumValues: enumValues(JOB_STATUS_LABELS),
    badgeTones: JOB_STATUS_TONES,
  },
  {
    key: 'pickupEmployeeName',
    label: 'Átvétel',
    type: 'string',
    sortable: false,
    filterable: false,
    render: (_value, row) => row.pickupEmployeeName ?? '—',
  },
  {
    key: 'dropoffEmployeeName',
    label: 'Leadás',
    type: 'string',
    sortable: false,
    filterable: false,
    render: (_value, row) => row.dropoffEmployeeName ?? row.pickupEmployeeName ?? '—',
  },
  {
    key: 'kitOverride',
    label: 'Figyelmeztetés',
    type: 'string',
    sortable: false,
    filterable: false,
    render: (_value, row) =>
      row.kitOverride ? (
        <Badge variant="warning">helyi BOM</Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  { key: 'createdAt', label: 'Létrehozva', type: 'date', sortable: true },
];

export function JobsTable({
  data,
  query,
  total,
  canWrite,
}: {
  data: JobRow[];
  query: DataTableQuery;
  total: number;
  canWrite: boolean;
}) {
  return (
    <DataTable<JobRow>
      bulkActions={
        canWrite
          ? [
              {
                key: 'cancel',
                label: 'Esemény törlése',
                confirm: '{n} esemény törlése?',
                run: (ids) => bulkCancelJobsAction(ids),
              },
            ]
          : undefined
      }
      mode="server"
      tableId="logistics-jobs"
      data={data}
      columns={columns}
      query={query}
      total={total}
      basePath="/logistics/jobs"
      rowHref={(r) => `/logistics/jobs/${r._id}`}
    />
  );
}
