/**
 * Server side of the merged Feladatok page: every module's `listMyAssignments` in one call
 * (cached per request, so the sidebar badge, the dashboard and the page share one fetch), turned
 * into colour-coded rows.
 */
import { cache } from 'react';
import type { TaskRef } from '@crm/core';
import { listMyHrAssignments } from '@crm/hr';
import { listMyLogisticsAssignments } from '@crm/logistics';
import { feladatApi, type FeladatSor } from '@crm/feladat';
import { FELADAT_ALLAPOT_LABELS } from '@crm/feladat/client';
import { budapestNap } from '@crm/lib/utils';
import { hataridoSav, type FeladatJelzes, type Teendo, type TeendoKategoria } from './teendo';

const MODUL_LABELS: Record<string, string> = {
  hr: 'HR',
  logistics: 'Logisztika',
  feladat: 'Feladat',
};

/** Everything waiting on the user in every module, one fetch per request. */
export const getSajatTaskRefs = cache(
  async (userId: string, permissions: string): Promise<TaskRef[]> => {
    const keys = permissions.split(',');
    const all = await Promise.all([
      listMyHrAssignments(userId, keys),
      listMyLogisticsAssignments(userId),
      feladatApi.listMyAssignments(userId),
    ]);
    return all.flat();
  }
);

/** Open items only — what is waiting on the user, without the assets they are responsible for. */
export function csakTeendok(refs: TaskRef[]): TaskRef[] {
  return refs.filter((t) => t.kind !== 'assignment');
}

export function kategoriaOf(t: Pick<TaskRef, 'module' | 'entityType'>): TeendoKategoria {
  if (t.module === 'feladat') return t.entityType === 'feladat-sajat' ? 'sajat' : 'kollegatol';
  if (t.module === 'hr') return t.entityType === 'timeoff' ? 'szabadsag' : 'hr';
  if (t.module === 'logistics') return 'logisztika';
  return 'egyeb';
}

/** A due date from any module → Budapest calendar day (`YYYY-MM-DD`). */
export function napOf(due: string | undefined): string | undefined {
  if (!due) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(due)) return due;
  const d = new Date(due);
  return Number.isNaN(d.getTime()) ? undefined : budapestNap(d);
}

export function maiNap(): string {
  return budapestNap(new Date());
}

export function jelzesOf(refs: TaskRef[]): FeladatJelzes {
  const ma = maiNap();
  const teendok = csakTeendok(refs);
  return {
    db: teendok.length,
    lejart: teendok.filter((t) => hataridoSav(napOf(t.dueDate), ma) === 'lejart').length,
    uj: teendok.filter(
      (t) =>
        t.module === 'feladat' &&
        t.entityType === 'feladat' &&
        t.status === FELADAT_ALLAPOT_LABELS.kiadva
    ).length,
  };
}

/** The sidebar badge — never lets a failing module break the whole layout. */
export async function getFeladatJelzes(
  userId: string,
  permissions: string[]
): Promise<FeladatJelzes> {
  try {
    return jelzesOf(await getSajatTaskRefs(userId, permissions.join(',')));
  } catch {
    return { db: 0, lejart: 0, uj: 0 };
  }
}

export function feladatTeendo(f: FeladatSor): Teendo {
  const elutasitott = f.allapot === 'elutasitva';
  return {
    key: `feladat-${f.id}`,
    kategoria: f.sajat ? 'sajat' : 'kollegatol',
    cim: f.cim,
    alcim: f.sajat
      ? f.csoport
        ? `Csoportos feladat · ${f.csoport.tagok.length} fő`
        : 'Saját feladat'
      : elutasitott
        ? `${f.felelosNev} elutasította — add ki másnak vagy vond vissza`
        : `${f.kiadoNev} adta${f.csoport ? ` · csoportos, ${f.csoport.tagok.length} fő` : ''}`,
    // The current step (#50) is the most telling status of a task in progress.
    allapot:
      f.aktualisLepes && f.allapot === 'elfogadva'
        ? `${f.aktualisLepes.sorszam}/${f.aktualisLepes.osszes} · ${f.aktualisLepes.nev}`
        : FELADAT_ALLAPOT_LABELS[f.allapot],
    hatarido: f.hatarido,
    uj: f.allapot === 'kiadva' && f.szerep === 'felelos' && !f.sajat,
    feladat: f,
    prioritas: f.prioritas,
  };
}

export function refTeendo(t: TaskRef): Teendo {
  const modul = MODUL_LABELS[t.module] ?? t.module;
  return {
    key: `${t.module}-${t.entityType}-${t.entityId}`,
    kategoria: kategoriaOf(t),
    cim: t.title,
    alcim: t.contextLabel ? `${modul} · ${t.contextLabel}` : modul,
    allapot: t.status,
    hatarido: napOf(t.dueDate),
    uj: false,
    url: t.url,
  };
}
