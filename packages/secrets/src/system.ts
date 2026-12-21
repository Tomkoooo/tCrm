/**
 * Viewer-less secret lookup for machine callers (inbound webhooks), server only, NOT for user
 * screens. The caller names the secret by a fixed convention (`<integration>:<source>`, matched
 * against the item key); the value never leaves the server. Call `logSystemSecretUse` only after
 * the request has authenticated with it, so forged requests cannot flood the log.
 */
import { connectDB } from '@crm/db-core';
import { decryptSecret } from './crypto';
import { SecretAccessLog } from './models/SecretAccessLog';
import { SecretProject } from './models/SecretProject';

/** Keys are not unique across projects: the oldest wins, so a later namesake cannot take over. */
async function findByName(name: string) {
  await connectDB();
  const projects = await SecretProject.find({ 'secrets.key': name }).lean().exec();
  const matches = projects.flatMap((project) =>
    project.secrets.filter((s) => s.key === name).map((item) => ({ project, item }))
  );
  // Item ids are ObjectIds: their order is their creation order.
  matches.sort((a, b) => String(a.item._id).localeCompare(String(b.item._id)));
  return matches[0] ?? null;
}

export async function systemSecretValueByName(name: string): Promise<string | null> {
  const found = await findByName(name);
  if (!found) return null;
  try {
    return decryptSecret(found.item.value);
  } catch {
    return null;
  }
}

export async function logSystemSecretUse(
  name: string,
  actor: { id: string; name: string }
): Promise<void> {
  const found = await findByName(name);
  if (!found) return;
  await SecretAccessLog.create({
    projectId: found.project._id,
    projectName: found.project.name,
    itemId: found.item._id,
    itemKey: found.item.key,
    actorId: actor.id,
    actorName: actor.name,
    action: 'system',
  });
}
