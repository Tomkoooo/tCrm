import { hasPermission } from '@crm/auth';
import { canManageAllSecrets, listProjects } from '@crm/secrets';
import { Container, parseDataTableQuery, buildDataTableMongoQuery } from '@crm/ui';
import type { ColumnDef } from '@crm/ui';
import { requireSecretViewer } from '@/lib/secrets-viewer';
import { SecretsTable, type SecretProjectRow } from './_components/secrets-table';

export default async function SecretsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await requireSecretViewer('secrets:read');
  if (!viewer) return null;

  const canWrite = await hasPermission('secrets:write');
  const query = parseDataTableQuery(await searchParams);

  const columns: Array<ColumnDef<SecretProjectRow>> = [
    {
      key: 'name',
      label: 'Projekt',
      type: 'string',
      sortable: true,
      filterable: true,
      searchable: true,
    },
    {
      key: 'description',
      label: 'Leírás',
      type: 'string',
      sortable: true,
      filterable: true,
      searchable: true,
    },
    {
      key: 'secretCount',
      label: 'Titkok száma',
      type: 'number',
      sortable: true,
    },
    {
      key: 'updatedAt',
      label: 'Frissítve',
      type: 'date',
      sortable: true,
    },
  ];

  const { filter, sort, skip, limit } = buildDataTableMongoQuery(query, columns);
  const { items: data, total } = await listProjects(viewer, { filter, sort, skip, limit });

  return (
    <Container className="flex max-w-6xl flex-col gap-3 md:gap-4">
      <div>
        <h1 className="text-2xl font-bold">Titoktár</h1>
        <p className="text-muted-foreground text-sm">
          Titkok projektenként: először hozzon létre egy projektet (pl. ügyfél vagy rendszer neve),
          majd a projekt oldalán adjon hozzá kulcs–érték párokat — egysoros (jelszó) vagy többsoros
          (cég-, bankadatok) mezővel. Az értékek titkosítva tárolódnak; megtekintés és másolás
          kérésre történik.
          {canManageAllSecrets(viewer) && (
            <span className="block">Ön minden projektet lát (secrets:manage).</span>
          )}
        </p>
        {canWrite && (
          <ol className="text-muted-foreground mt-2 list-decimal space-y-1 pl-5 text-sm">
            <li>Kattintson az „Új projekt” gombra a táblázat felett.</li>
            <li>Nyissa meg a projektet, és adja hozzá a titkokat kulcsonként.</li>
            <li>Opcionálisan ossza meg a projektet szerepkörökkel vagy felhasználókkal.</li>
          </ol>
        )}
      </div>

      <SecretsTable data={data} columns={columns} query={query} total={total} canWrite={canWrite} />
    </Container>
  );
}
