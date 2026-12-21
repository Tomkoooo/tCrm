'use client';

import { useState } from 'react';
import { Button } from '@crm/ui';
import { feladatKategoriaAction } from '../actions';
import { KategoriaMezo } from './kategoria-mezo';
import { useFeladatMuvelet } from './use-feladat-muvelet';

/**
 * Re-file a task under another kategória (T-9) — for the kiadó and admins, also on a closed
 * task. Saves on its own, separate from the deadline / priority dialog.
 */
export function KategoriaSzerkeszto({
  id,
  kategoria = '',
  kategoriak,
}: {
  id: string;
  kategoria?: string;
  kategoriak: string[];
}) {
  const [ertek, setErtek] = useState(kategoria);
  const { pending, futtat } = useFeladatMuvelet();
  const valtozott = ertek.trim() !== kategoria;
  return (
    <div className="flex flex-col gap-2">
      <KategoriaMezo
        id={`kategoria-${id}`}
        value={ertek}
        onChange={setErtek}
        kategoriak={kategoriak}
        disabled={pending}
      />
      {valtozott && (
        <Button
          size="sm"
          disabled={pending || !ertek.trim()}
          onClick={() => futtat(() => feladatKategoriaAction(id, ertek))}
        >
          Kategória mentése
        </Button>
      )}
    </div>
  );
}
