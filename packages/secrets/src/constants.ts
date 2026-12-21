export type SecretValueFormat = 'single' | 'multiline';

export type SecretAccessAction =
  | 'reveal'
  | 'copy'
  | 'create'
  | 'update'
  | 'delete'
  | 'share'
  | 'system';

export const SECRET_ACCESS_ACTION_LABELS: Record<SecretAccessAction, string> = {
  reveal: 'Megjelenítés',
  copy: 'Másolás',
  create: 'Hozzáadás',
  update: 'Módosítás',
  delete: 'Törlés',
  share: 'Megosztás',
  system: 'Gépi használat',
};

/** Copied values are cleared from the clipboard after this long (best effort). */
export const CLIPBOARD_CLEAR_MS = 30_000;
