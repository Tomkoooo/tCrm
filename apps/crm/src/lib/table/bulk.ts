import type { BulkActionResult } from '@crm/ui';

/** One bulk request never touches more rows than this (a runaway select-all guard). */
export const BULK_MAX = 200;

export type BulkStep = { ok: boolean; message?: string };

/**
 * Runs the same per-row call as the single edit on every key, one after the other, so status
 * history, change log and notifications of each row still fire. Counts the rows that went
 * through; the first failure message is kept to tell why the rest did not.
 */
export async function runBulk(
  keys: string[],
  step: (key: string) => Promise<BulkStep>
): Promise<BulkActionResult> {
  const unique = [...new Set(keys)];
  if (unique.length === 0) return { ok: false, db: 0, message: 'Nincs kijelölt sor.' };
  if (unique.length > BULK_MAX)
    return { ok: false, db: 0, message: `Egyszerre legfeljebb ${BULK_MAX} sor módosítható.` };
  let db = 0;
  let firstError: string | undefined;
  for (const key of unique) {
    try {
      const r = await step(key);
      if (r.ok) db++;
      else firstError ??= r.message;
    } catch (e) {
      firstError ??= e instanceof Error ? e.message : 'Ismeretlen hiba';
    }
  }
  const failed = unique.length - db;
  if (failed === 0) return { ok: true, db, message: `${db} sor módosítva.` };
  return {
    ok: db > 0,
    db,
    message: `${db} sor módosítva, ${failed} nem sikerült${firstError ? `: ${firstError}` : '.'}`,
  };
}
