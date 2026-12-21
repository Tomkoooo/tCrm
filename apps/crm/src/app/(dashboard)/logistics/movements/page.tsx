import {
  MOVEMENT_STATUS_LABELS,
  MOVEMENT_STATUS_TONES,
  MOVEMENT_TYPE_LABELS,
  enumValues,
} from '@/lib/table/tones';
import Link from 'next/link';
import { hasPermission, requireAnyPermission } from '@crm/auth';
import { LOGISTICS_READ_PERMISSION_KEYS } from '@crm/logistics/permissions';
import { connectDB, StockMovement } from '@crm/db-core';
import { Container, parseDataTableQuery, buildDataTableMongoQuery } from '@crm/ui';
import type { ColumnDef } from '@crm/ui';
import { Button } from '@crm/ui';
import { MovementsTable, type MovementRow } from './_components/movements-table';

export default async function MovementsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAnyPermission([...LOGISTICS_READ_PERMISSION_KEYS]);
  await connectDB();

  const query = parseDataTableQuery(await searchParams);
  const columns: Array<ColumnDef<MovementRow>> = [
    {
      key: 'reference',
      label: 'Hivatkozás',
      type: 'string',
      sortable: true,
      filterable: true,
      searchable: true,
    },
    {
      key: 'type',
      label: 'Típus',
      type: 'enum',
      sortable: true,
      filterable: true,
      enumValues: enumValues(MOVEMENT_TYPE_LABELS),
    },
    {
      key: 'status',
      label: 'Státusz',
      type: 'enum',
      sortable: true,
      filterable: true,
      enumValues: enumValues(MOVEMENT_STATUS_LABELS),
      badgeTones: MOVEMENT_STATUS_TONES,
    },
    { key: 'lineCount', label: 'Sorok', type: 'number', sortable: true },
    { key: 'createdAt', label: 'Létrehozva', type: 'date', sortable: true },
  ];

  const { filter, sort, skip, limit } = buildDataTableMongoQuery(query, columns);
  const [items, total] = await Promise.all([
    StockMovement.find(filter).sort(sort).skip(skip).limit(limit).lean().exec(),
    StockMovement.countDocuments(filter).exec(),
  ]);

  const typeLabels: Record<string, string> = {
    grn: 'Bevételezés',
    pick: 'Kiadás',
    transfer: 'Raktárközi',
    return: 'Visszáru',
    adjustment: 'Korrekció',
  };
  const statusLabels: Record<string, string> = {
    draft: 'Tervezet',
    confirmed: 'Megerősítve',
    cancelled: 'Elutasítva',
  };

  const data: MovementRow[] = items.map((m) => ({
    _id: String(m._id),
    reference: m.reference,
    type: typeLabels[m.type] ?? m.type,
    status: statusLabels[m.status] ?? m.status,
    lineCount: m.lines?.length ?? 0,
    createdAt: m.createdAt,
  }));

  return (
    <Container className="flex max-w-6xl flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Készletmozgások</h1>
          <p className="text-muted-foreground text-sm">
            Bevételezés, kiadás, raktárközi átadás és visszáru.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href="/logistics">Logisztika</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/logistics/movements/new/grn">Új bevételezés</Link>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <Link href="/logistics/movements/new/pick">Új kiadás</Link>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <Link href="/logistics/movements/new/transfer">Új átadás</Link>
          </Button>
        </div>
      </div>

      <MovementsTable
        data={data}
        columns={columns}
        query={query}
        total={total}
        canWrite={await hasPermission('logistics:write')}
      />
    </Container>
  );
}
