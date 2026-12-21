/**
 * Access resolvers for protected (`vedett`) media.
 *
 * A protected file is served only if one of its `usages[].entityType` has a resolver that allows
 * the viewer on that usage's entity. The app registers them (`apps/crm/src/lib/vedett-media.ts`),
 * so this package imports no domain package. An entity type without a resolver grants nothing.
 */
import type { MediaUsage } from '@crm/db-core';

export type MediaViewer = { userId: string; permissions: string[] };

export type VedettMediaResolver = {
  /** May the viewer open files attached to this entity? */
  canView(viewer: MediaViewer, entityId: string): Promise<boolean>;
  /** May the viewer upload for this entity? `entityId` is null while it is being created. */
  canUpload(viewer: MediaViewer, entityId: string | null): Promise<boolean>;
};

const resolvers = new Map<string, VedettMediaResolver>();

/** Registers (or replaces) the resolver of one entity type. */
export function registerVedettMediaResolver(
  entityType: string,
  resolver: VedettMediaResolver
): void {
  resolvers.set(entityType, resolver);
}

export function getVedettMediaResolver(entityType: string): VedettMediaResolver | undefined {
  return resolvers.get(entityType);
}

/** True if any usage's resolver lets the viewer see the file. No usage, no access. */
export async function canViewVedettMedia(
  media: { usages?: Array<Pick<MediaUsage, 'entityType' | 'entityId'>> },
  viewer: MediaViewer
): Promise<boolean> {
  for (const usage of media.usages ?? []) {
    const resolver = resolvers.get(usage.entityType);
    if (!resolver) continue;
    try {
      if (await resolver.canView(viewer, String(usage.entityId))) return true;
    } catch {
      // A failing resolver denies, it never throws through the file route.
    }
  }
  return false;
}

/** Test helper: forgets every resolver. */
export function clearVedettMediaResolvers(): void {
  resolvers.clear();
}
