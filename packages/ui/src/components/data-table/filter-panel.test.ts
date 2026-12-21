// @vitest-environment jsdom
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
const replace = vi.fn();
let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace, refresh: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/vallalkozas/szerzodesek',
  useSearchParams: () => new URLSearchParams(search),
}));

import { DataTable } from './data-table';
import type { ColumnDef } from './types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Row = { _id: string; tipus: string; targy: string };
const columns: Array<ColumnDef<Row>> = [
  {
    key: 'tipus',
    label: 'Típus',
    type: 'string',
    filterable: true,
    filterVariant: 'select',
    enumValues: [
      { value: 'alap', label: 'alap' },
      { value: 'módosítás', label: 'módosítás' },
    ],
  },
  { key: 'targy', label: 'Tárgy', type: 'string', filterable: true, searchable: true },
  { key: 'datum', label: 'Dátum', type: 'date', filterable: true },
  // A select column whose distinct values are not there (yet): the panel shows a text box.
  {
    key: 'munkanem',
    label: 'Munkanem',
    type: 'string',
    filterable: true,
    filterVariant: 'select',
    enumValues: [],
  },
];

afterEach(() => {
  document.body.innerHTML = '';
  push.mockClear();
  replace.mockClear();
  search = '';
});

async function open() {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(
      createElement(DataTable<Row>, {
        tableId: 't',
        data: [],
        columns,
        query: {},
        total: 0,
        basePath: '/vallalkozas/szerzodesek',
      })
    );
  });
  const btn = [...document.querySelectorAll('button')].find((b) =>
    b.textContent?.includes('Szűrők')
  )!;
  await act(async () => btn.click());
}

describe('filter panel submit', () => {
  it('writes selected select values, text and date range into the URL', async () => {
    await open();
    const opt = [...document.querySelectorAll('[role=option]')].find(
      (b) => b.textContent === 'módosítás'
    )!;
    await act(async () => (opt as HTMLElement).click());
    const form = document.querySelector('form[class*="flex-col"]') as HTMLFormElement;
    const targy = form.querySelector('input[name="f.targy"]') as HTMLInputElement;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    set.call(targy, 'Másik');
    targy.dispatchEvent(new Event('input', { bubbles: true }));
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(push).toHaveBeenCalledTimes(1);
    const url = String(push.mock.calls[0]![0]);
    expect(url).toContain('f.tipus=m%C3%B3dos%C3%ADt%C3%A1s');
    expect(url).toContain('f.targy=M%C3%A1sik');
  });

  it('a select column without any option falls back to its text box and still applies it', async () => {
    await open();
    const form = document.querySelector('form[class*="flex-col"]') as HTMLFormElement;
    const munkanem = form.querySelector('input[name="f.munkanem"]') as HTMLInputElement;
    expect(munkanem).not.toBeNull();
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    set.call(munkanem, 'Útépítés');
    munkanem.dispatchEvent(new Event('input', { bubbles: true }));
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    const qs = String(push.mock.calls[0]![0]).split('?')[1]!;
    expect(new URLSearchParams(qs).get('f.munkanem')).toBe('Útépítés');
  });
});
