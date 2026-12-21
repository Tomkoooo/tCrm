/**
 * The Titoktár facade. Every call takes the viewer and checks the access itself; callers only
 * authenticate. No returned view carries a value: `reveal` hands out one at a time and logs it.
 */
import mongoose from 'mongoose';
import { connectDB, Role, User } from '@crm/db-core';
import {
  buildSecretProjectListFilter,
  canDeleteSecretProject,
  canManageSecretProjectAccess,
  canReadSecretProject,
  canWriteSecretProject,
  type SecretAccessUser,
} from './access';
import { decryptSecret, encryptSecret } from './crypto';
import type { SecretAccessAction } from './constants';
import { SecretAccessLog } from './models/SecretAccessLog';
import { SecretProject, type ISecretProject } from './models/SecretProject';
import type { SecretAccessLogEntry, SecretProjectView } from './types';
import type {
  SecretItemInput,
  SecretItemUpdateInput,
  SecretProjectAccessInput,
  SecretProjectInput,
} from './validation';

export type SecretViewer = SecretAccessUser & { name: string };

/** A refusal or failure whose message may be shown to the user. */
export class SecretsError extends Error {}

const NOT_FOUND = 'Projekt nem található.';
const DENIED = 'Nincs jogosultság.';

async function findProject(projectId: string) {
  await connectDB();
  return mongoose.Types.ObjectId.isValid(projectId)
    ? SecretProject.findById(projectId).exec()
    : null;
}

async function projectFor(
  viewer: SecretViewer,
  projectId: string,
  allowed: (viewer: SecretViewer, project: ISecretProject) => boolean
) {
  const project = await findProject(projectId);
  if (!project) throw new SecretsError(NOT_FOUND);
  if (!allowed(viewer, project)) throw new SecretsError(DENIED);
  return project;
}

function itemOf(project: ISecretProject, itemId: string) {
  const item = project.secrets.find((s) => s._id.toString() === itemId);
  if (!item) throw new SecretsError('Titok nem található.');
  return item;
}

function assertNewKey(project: ISecretProject, key: string, exceptItemId?: string) {
  const lower = key.toLowerCase();
  if (
    project.secrets.some((s) => s._id.toString() !== exceptItemId && s.key.toLowerCase() === lower)
  ) {
    throw new SecretsError('Ez a kulcs már létezik a projektben.');
  }
}

function encrypt(value: string): string {
  try {
    return encryptSecret(value);
  } catch {
    throw new SecretsError(
      'Titkosítás sikertelen. Ellenőrizze a SECRETS_ENCRYPTION_KEY beállítást.'
    );
  }
}

async function log(
  viewer: SecretViewer,
  project: ISecretProject,
  action: SecretAccessAction,
  item?: { _id: mongoose.Types.ObjectId; key: string }
) {
  await SecretAccessLog.create({
    projectId: project._id,
    projectName: project.name,
    itemId: item?._id,
    itemKey: item?.key,
    actorId: viewer.id,
    actorName: viewer.name,
    action,
  });
}

/** Mongo filter of the projects the viewer may see, for the server-mode list. */
export function secretProjectListFilter(viewer: SecretViewer): Record<string, unknown> {
  if (!('$or' in buildSecretProjectListFilter(viewer))) return {};
  // Cast here: the caller may nest this under `$and` with a filter of its own.
  const oid = (id: string) => new mongoose.Types.ObjectId(id);
  const roleIds = viewer.roleIds.filter((id) => mongoose.Types.ObjectId.isValid(id)).map(oid);
  return {
    $or: [
      { createdBy: oid(viewer.id) },
      { allowedUsers: oid(viewer.id) },
      ...(roleIds.length > 0 ? [{ allowedRoles: { $in: roleIds } }] : []),
    ],
  };
}

export async function listProjects(
  viewer: SecretViewer,
  query: {
    filter: Record<string, unknown>;
    sort: Record<string, 1 | -1>;
    skip: number;
    limit: number;
  }
) {
  if (!viewer.permissions.includes('secrets:read')) throw new SecretsError(DENIED);
  await connectDB();
  const access = secretProjectListFilter(viewer);
  const filter = Object.keys(access).length === 0 ? query.filter : { $and: [access, query.filter] };
  const [docs, total] = await Promise.all([
    SecretProject.find(filter)
      .sort(query.sort)
      .skip(query.skip)
      .limit(query.limit)
      .select('name description secrets._id createdBy createdAt updatedAt')
      .lean()
      .exec(),
    SecretProject.countDocuments(filter).exec(),
  ]);
  const items = docs.map((p) => ({
    _id: String(p._id),
    name: p.name,
    description: p.description ?? '',
    secretCount: p.secrets?.length ?? 0,
    isOwner: p.createdBy?.toString() === viewer.id,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));
  return { items, total };
}

/** `null` when it does not exist or the viewer may not see it. */
export async function getProject(
  viewer: SecretViewer,
  projectId: string
): Promise<SecretProjectView | null> {
  const project = await findProject(projectId);
  if (!project || !canReadSecretProject(viewer, project)) return null;
  const ids = (list?: mongoose.Types.ObjectId[]) => (list ?? []).map(String);
  return {
    id: String(project._id),
    name: project.name,
    description: project.description,
    items: project.secrets.map((s) => ({
      id: s._id.toString(),
      key: s.key,
      valueFormat: s.valueFormat,
      description: s.description,
    })),
    allowedRoleIds: ids(project.allowedRoles),
    allowedUserIds: ids(project.allowedUsers),
    readOnlyRoleIds: ids(project.readOnlyRoles),
    readOnlyUserIds: ids(project.readOnlyUsers),
    canWrite: canWriteSecretProject(viewer, project),
    canDelete: canDeleteSecretProject(viewer, project),
    canManageAccess: canManageSecretProjectAccess(viewer, project),
  };
}

export async function createProject(
  viewer: SecretViewer,
  input: SecretProjectInput
): Promise<string> {
  if (!viewer.permissions.includes('secrets:write')) throw new SecretsError(DENIED);
  await connectDB();
  const project = await SecretProject.create({
    name: input.name,
    description: input.description || undefined,
    secrets: [],
    allowedRoles: [],
    allowedUsers: [],
    createdBy: viewer.id,
  });
  return project._id.toString();
}

export async function updateProject(
  viewer: SecretViewer,
  projectId: string,
  input: SecretProjectInput
): Promise<void> {
  const project = await projectFor(viewer, projectId, canWriteSecretProject);
  project.name = input.name;
  project.description = input.description || undefined;
  await project.save();
}

export async function deleteProject(viewer: SecretViewer, projectId: string): Promise<void> {
  const project = await projectFor(viewer, projectId, canDeleteSecretProject);
  await project.deleteOne();
  await log(viewer, project, 'delete');
}

export async function addItem(
  viewer: SecretViewer,
  projectId: string,
  input: SecretItemInput
): Promise<void> {
  const project = await projectFor(viewer, projectId, canWriteSecretProject);
  assertNewKey(project, input.key);
  project.secrets.push({
    key: input.key,
    value: encrypt(input.value),
    valueFormat: input.valueFormat,
    description: input.description || undefined,
    updatedBy: new mongoose.Types.ObjectId(viewer.id),
    updatedAt: new Date(),
  } as never);
  await project.save();
  await log(viewer, project, 'create', project.secrets[project.secrets.length - 1]);
}

export async function updateItem(
  viewer: SecretViewer,
  projectId: string,
  itemId: string,
  input: SecretItemUpdateInput
): Promise<void> {
  const project = await projectFor(viewer, projectId, canWriteSecretProject);
  const item = itemOf(project, itemId);
  assertNewKey(project, input.key, itemId);
  item.key = input.key;
  item.valueFormat = input.valueFormat;
  item.description = input.description || undefined;
  item.updatedBy = new mongoose.Types.ObjectId(viewer.id);
  item.updatedAt = new Date();
  // Empty keeps the stored value.
  const value = input.value?.trim();
  if (value) item.value = encrypt(value);
  await project.save();
  await log(viewer, project, 'update', item);
}

export async function deleteItem(
  viewer: SecretViewer,
  projectId: string,
  itemId: string
): Promise<void> {
  const project = await projectFor(viewer, projectId, canWriteSecretProject);
  const item = itemOf(project, itemId);
  project.secrets = project.secrets.filter((s) => s._id.toString() !== itemId) as never;
  await project.save();
  await log(viewer, project, 'delete', item);
}

/** One value, logged before it is handed out. */
export async function reveal(
  viewer: SecretViewer,
  projectId: string,
  itemId: string,
  purpose: 'reveal' | 'copy'
): Promise<string> {
  const project = await projectFor(viewer, projectId, canReadSecretProject);
  const item = itemOf(project, itemId);
  let value: string;
  try {
    value = decryptSecret(item.value);
  } catch {
    throw new SecretsError('Visszafejtés sikertelen.');
  }
  await log(viewer, project, purpose === 'copy' ? 'copy' : 'reveal', item);
  return value;
}

export async function setSharing(
  viewer: SecretViewer,
  projectId: string,
  input: SecretProjectAccessInput
): Promise<void> {
  const project = await projectFor(viewer, projectId, canManageSecretProjectAccess);
  const roleIds = [...new Set(input.allowedRoleIds)];
  const userIds = [...new Set(input.allowedUserIds)];
  if (roleIds.length && (await Role.countDocuments({ _id: { $in: roleIds } })) !== roleIds.length) {
    throw new SecretsError('Érvénytelen szerepkör azonosító.');
  }
  if (userIds.length && (await User.countDocuments({ _id: { $in: userIds } })) !== userIds.length) {
    throw new SecretsError('Érvénytelen felhasználó azonosító.');
  }
  const oids = (list: string[]) => list.map((id) => new mongoose.Types.ObjectId(id));
  project.allowedRoles = oids(roleIds);
  project.allowedUsers = oids(userIds);
  project.readOnlyRoles = oids(roleIds.filter((id) => input.readOnlyRoleIds.includes(id)));
  project.readOnlyUsers = oids(userIds.filter((id) => input.readOnlyUserIds.includes(id)));
  await project.save();
  await log(viewer, project, 'share');
}

/** The project's log, newest first: for those who decide about its sharing. */
export async function listAccessLog(
  viewer: SecretViewer,
  projectId: string,
  limit = 500
): Promise<SecretAccessLogEntry[]> {
  const project = await projectFor(viewer, projectId, canManageSecretProjectAccess);
  const rows = await SecretAccessLog.find({ projectId: project._id })
    .sort({ at: -1 })
    .limit(limit)
    .lean()
    .exec();
  return rows.map((r) => ({
    id: String(r._id),
    action: r.action,
    userName: r.actorName,
    itemKey: r.itemKey,
    at: r.at,
  }));
}
