'use server';

import { revalidatePath } from 'next/cache';
import { requirePermission } from '@crm/auth';
import { connectDB, User } from '@crm/db-core';
import {
  addItem,
  createProject,
  deleteItem,
  deleteProject,
  reveal,
  secretItemSchema,
  secretItemUpdateSchema,
  secretProjectAccessSchema,
  secretProjectSchema,
  SecretsError,
  setSharing,
  updateItem,
  updateProject,
  type SecretViewer,
} from '@crm/secrets';
import { requireSecretViewer } from '@/lib/secrets-viewer';

export type SecretFormState =
  | { success: false; fieldErrors?: Record<string, string[]>; message?: string }
  | { success: true; message?: string; id?: string; value?: string };

function zodToFieldErrors(issues: Array<{ path: PropertyKey[]; message: string }>) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'form';
    fieldErrors[key] = fieldErrors[key] ?? [];
    fieldErrors[key].push(issue.message);
  }
  return fieldErrors;
}

/** Authenticates, runs one facade call and turns its refusals into a form state. */
async function withViewer(
  permission: string,
  run: (viewer: SecretViewer) => Promise<SecretFormState>
): Promise<SecretFormState> {
  const viewer = await requireSecretViewer(permission);
  if (!viewer) return { success: false, message: 'Felhasználó nem található.' };
  try {
    return await run(viewer);
  } catch (error) {
    if (error instanceof SecretsError) return { success: false, message: error.message };
    throw error;
  }
}

function projectInput(formData: FormData) {
  return secretProjectSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') || undefined,
  });
}

function itemInput(formData: FormData) {
  return {
    key: formData.get('key'),
    value: formData.get('value') || undefined,
    valueFormat: formData.get('valueFormat') === 'multiline' ? 'multiline' : 'single',
    description: formData.get('description') || undefined,
  };
}

export async function createSecretProjectAction(
  _prev: SecretFormState,
  formData: FormData
): Promise<SecretFormState> {
  return withViewer('secrets:write', async (viewer) => {
    const parsed = projectInput(formData);
    if (!parsed.success) {
      return { success: false, fieldErrors: zodToFieldErrors(parsed.error.issues) };
    }
    const id = await createProject(viewer, parsed.data);
    revalidatePath('/secrets');
    return { success: true, message: 'Titok projekt létrehozva.', id };
  });
}

export async function updateSecretProjectAction(
  projectId: string,
  _prev: SecretFormState,
  formData: FormData
): Promise<SecretFormState> {
  return withViewer('secrets:write', async (viewer) => {
    const parsed = projectInput(formData);
    if (!parsed.success) {
      return { success: false, fieldErrors: zodToFieldErrors(parsed.error.issues) };
    }
    await updateProject(viewer, projectId, parsed.data);
    revalidatePath('/secrets');
    revalidatePath(`/secrets/${projectId}`);
    return { success: true, message: 'Projekt frissítve.' };
  });
}

export async function deleteSecretProjectAction(projectId: string): Promise<SecretFormState> {
  return withViewer('secrets:delete', async (viewer) => {
    await deleteProject(viewer, projectId);
    revalidatePath('/secrets');
    return { success: true, message: 'Projekt törölve.' };
  });
}

export async function addSecretItemAction(
  projectId: string,
  _prev: SecretFormState,
  formData: FormData
): Promise<SecretFormState> {
  return withViewer('secrets:write', async (viewer) => {
    const parsed = secretItemSchema.safeParse(itemInput(formData));
    if (!parsed.success) {
      return { success: false, fieldErrors: zodToFieldErrors(parsed.error.issues) };
    }
    await addItem(viewer, projectId, parsed.data);
    revalidatePath(`/secrets/${projectId}`);
    return { success: true, message: 'Titok hozzáadva.' };
  });
}

export async function updateSecretItemAction(
  projectId: string,
  itemId: string,
  _prev: SecretFormState,
  formData: FormData
): Promise<SecretFormState> {
  return withViewer('secrets:write', async (viewer) => {
    const parsed = secretItemUpdateSchema.safeParse(itemInput(formData));
    if (!parsed.success) {
      return { success: false, fieldErrors: zodToFieldErrors(parsed.error.issues) };
    }
    await updateItem(viewer, projectId, itemId, parsed.data);
    revalidatePath(`/secrets/${projectId}`);
    return { success: true, message: 'Titok frissítve.' };
  });
}

export async function deleteSecretItemAction(
  projectId: string,
  itemId: string
): Promise<SecretFormState> {
  return withViewer('secrets:write', async (viewer) => {
    await deleteItem(viewer, projectId, itemId);
    revalidatePath(`/secrets/${projectId}`);
    return { success: true, message: 'Titok törölve.' };
  });
}

export async function revealSecretValueAction(
  projectId: string,
  itemId: string,
  purpose: 'reveal' | 'copy'
): Promise<SecretFormState> {
  return withViewer('secrets:read', async (viewer) => ({
    success: true,
    value: await reveal(viewer, projectId, itemId, purpose === 'copy' ? 'copy' : 'reveal'),
  }));
}

export async function updateSecretProjectAccessAction(
  projectId: string,
  _prev: SecretFormState,
  formData: FormData
): Promise<SecretFormState> {
  return withViewer('secrets:read', async (viewer) => {
    const list = (name: string) => formData.getAll(name).map(String);
    const parsed = secretProjectAccessSchema.safeParse({
      allowedRoleIds: list('allowedRoleIds'),
      allowedUserIds: list('allowedUserIds'),
      readOnlyRoleIds: list('readOnlyRoleIds'),
      readOnlyUserIds: list('readOnlyUserIds'),
    });
    if (!parsed.success) {
      return { success: false, fieldErrors: zodToFieldErrors(parsed.error.issues) };
    }
    await setSharing(viewer, projectId, parsed.data);
    revalidatePath(`/secrets/${projectId}`);
    revalidatePath('/secrets');
    return { success: true, message: 'Megosztás mentve.' };
  });
}

export async function searchUsersForSecretAccessAction(query: string) {
  await requirePermission('secrets:read');
  await connectDB();

  const q = query.trim();
  if (q.length < 1) return [];

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const users = await User.find({
    isActive: true,
    $or: [{ name: regex }, { email: regex }],
  })
    .sort({ name: 1 })
    .limit(20)
    .select({ name: 1, email: 1 })
    .lean()
    .exec();

  return users.map((u) => ({
    value: String(u._id),
    label: u.name || u.email,
    sublabel: u.email,
  }));
}
