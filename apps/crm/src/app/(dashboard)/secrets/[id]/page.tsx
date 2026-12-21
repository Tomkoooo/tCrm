import { notFound } from 'next/navigation';
import { Role, User } from '@crm/db-core';
import { getProject, listAccessLog } from '@crm/secrets';
import { Container, Button, ListBackLink } from '@crm/ui';
import { requireSecretViewer } from '@/lib/secrets-viewer';
import { SecretItemsPanel } from '../_components/secret-items-panel';
import { SecretAccessDialog } from '../_components/secret-access-dialog';
import { SecretAccessLogTable } from '../_components/secret-access-log';
import { EditSecretProjectButton } from '../_components/edit-secret-project-button';
import { DeleteSecretProjectButton } from '../_components/delete-secret-project-button';

export default async function SecretProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireSecretViewer('secrets:read');
  if (!viewer) return notFound();
  const { id } = await params;

  const project = await getProject(viewer, id);
  if (!project) return notFound();

  const {
    items,
    canWrite,
    canDelete,
    canManageAccess,
    allowedUserIds: initialUserIds,
    allowedRoleIds: initialRoleIds,
  } = project;
  const accessLog = canManageAccess ? await listAccessLog(viewer, id) : [];

  const [roles, sharedUsers] = canManageAccess
    ? await Promise.all([
        Role.find().sort({ name: 1 }).select('name').lean().exec(),
        initialUserIds.length > 0
          ? User.find({ _id: { $in: initialUserIds } })
              .select('name email')
              .lean()
              .exec()
          : Promise.resolve([]),
      ])
    : [[], []];

  return (
    <Container className="flex max-w-6xl flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-2xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-muted-foreground break-words text-sm">{project.description}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {canManageAccess && (
            <SecretAccessDialog
              projectId={id}
              roles={roles.map((r) => ({ id: String(r._id), name: r.name }))}
              initialUsers={sharedUsers.map((u) => ({
                id: String(u._id),
                name: u.name,
                email: u.email,
              }))}
              initialRoleIds={initialRoleIds}
              initialUserIds={initialUserIds}
              initialReadOnlyRoleIds={project.readOnlyRoleIds}
              initialReadOnlyUserIds={project.readOnlyUserIds}
            />
          )}
          {canWrite && (
            <EditSecretProjectButton
              projectId={id}
              name={project.name}
              description={project.description}
            />
          )}
          <Button asChild variant="outline" size="sm">
            <ListBackLink href="/secrets">Vissza a listához</ListBackLink>
          </Button>
          {canDelete && <DeleteSecretProjectButton projectId={id} />}
        </div>
      </div>

      <SecretItemsPanel projectId={id} items={items} canWrite={canWrite} />

      {canManageAccess && <SecretAccessLogTable projectId={id} entries={accessLog} />}
    </Container>
  );
}
