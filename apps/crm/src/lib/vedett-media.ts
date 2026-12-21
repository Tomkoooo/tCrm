/**
 * Which entity types may own a protected file, and who may see or upload it. Add one
 * `registerVedettMediaResolver(entityType, { canView, canUpload })` per owner inside this
 * function; `@crm/media` imports no domain package and only asks what is registered here.
 */
import { registerVedettMediaResolver } from '@crm/media';
import { feladatApi } from '@crm/feladat';

/** Entity type of task attachments (with the task and on its comments). */
export const FELADAT_MEDIA_ENTITY = 'feladat';
export const FELADAT_MEDIA_FIELD = 'csatolmanyok';

let kesz = false;

/** Idempotent — every route / action that touches protected media calls it first. */
export function regisztralVedettMedia(): void {
  if (kesz) return;
  registerVedettMediaResolver(FELADAT_MEDIA_ENTITY, {
    canView: (viewer, entityId) => feladatApi.canViewFeladat(viewer, entityId),
    canUpload: (viewer, entityId) => feladatApi.canUploadFeladatCsatolmany(viewer, entityId),
  });
  kesz = true;
}
