import { connectDB } from '@crm/db-core';
import type { Types } from 'mongoose';
import { decryptSecret, encryptSecret, isCurrentSecretPayload } from './crypto';
import { SecretProject } from './models/SecretProject';

export type RotationResult = { total: number; outdated: number; unreadable: string[] };

/**
 * Re-encrypts every value that is not in the current format under the current key.
 * A dry run by default. Nothing is written when any value cannot be read.
 */
export async function rotateSecrets(opts: { apply?: boolean } = {}): Promise<RotationResult> {
  await connectDB();
  const projects = await SecretProject.find().exec();
  const result: RotationResult = { total: 0, outdated: 0, unreadable: [] };
  const changes: Array<{
    projectId: Types.ObjectId;
    itemId: Types.ObjectId;
    from: string;
    to: string;
  }> = [];

  for (const project of projects) {
    for (const item of project.secrets) {
      result.total += 1;
      if (isCurrentSecretPayload(item.value)) continue;
      result.outdated += 1;
      try {
        const to = encryptSecret(decryptSecret(item.value));
        changes.push({ projectId: project._id, itemId: item._id, from: item.value, to });
      } catch {
        result.unreadable.push(`${project.name} / ${item.key}`);
      }
    }
  }

  if (opts.apply && result.unreadable.length === 0) {
    for (const c of changes) {
      // Matching the old value leaves an edit made meanwhile untouched; timestamps stay.
      await SecretProject.updateOne(
        { _id: c.projectId, secrets: { $elemMatch: { _id: c.itemId, value: c.from } } },
        { $set: { 'secrets.$.value': c.to } },
        { timestamps: false }
      ).exec();
    }
  }

  return result;
}
