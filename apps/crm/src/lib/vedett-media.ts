/**
 * Which entity types may own a protected file, and who may see or upload it. Add one
 * `registerVedettMediaResolver(entityType, { canView, canUpload })` per owner inside this
 * function; `@crm/media` imports no domain package and only asks what is registered here.
 * Nothing owns protected files yet, so every one is refused.
 */
export function regisztralVedettMedia(): void {}
