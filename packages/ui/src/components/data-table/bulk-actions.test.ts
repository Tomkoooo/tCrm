import { describe, expect, it, vi } from 'vitest';
import { BULK_CLEAR_VALUE, bulkConfirmText, resolveBulkActions } from './bulk-actions';
import type { ColumnDef } from './types';

type Row = { _id: string; status: string };
const columns: Array<ColumnDef<Row>> = [
  { key: 'name', label: 'Név' },
  {
    key: 'status',
    label: 'Státusz',
    type: 'enum',
    bulkEditable: true,
    enumValues: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ],
  },
];

describe('resolveBulkActions', () => {
  it('derives a "<label> módosítása" action from a bulkEditable enum column', async () => {
    const onBulkSet = vi.fn().mockResolvedValue({ ok: true, db: 2 });
    const [a] = resolveBulkActions(columns, undefined, onBulkSet, []);
    expect(a?.label).toBe('Státusz módosítása');
    expect(a?.options).toEqual([
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]);
    await a?.run(['1', '2'], 'b');
    expect(onBulkSet).toHaveBeenCalledWith('status', ['1', '2'], 'b');
  });

  it('adds no derived action without onBulkSet or bulkEditable', () => {
    expect(resolveBulkActions(columns, undefined, undefined, [])).toEqual([]);
    expect(
      resolveBulkActions(
        [{ key: 's', label: 'S', type: 'enum', enumValues: [{ value: 'x', label: 'X' }] }],
        undefined,
        vi.fn(),
        []
      )
    ).toEqual([]);
  });

  it('builds options from the selected rows and drops an action with none', () => {
    const run = vi.fn();
    const action = {
      key: 'k',
      label: 'Állapot',
      options: (rows: Row[]) =>
        ['a', 'b']
          .filter((v) => rows.every((r) => r.status !== v))
          .map((v) => ({ value: v, label: v })),
      run,
    };
    expect(
      resolveBulkActions(columns, [action], undefined, [{ _id: '1', status: 'a' }])[0]?.options
    ).toEqual([{ value: 'b', label: 'b' }]);
    expect(
      resolveBulkActions(columns, [action], undefined, [
        { _id: '1', status: 'a' },
        { _id: '2', status: 'b' },
      ])
    ).toEqual([]);
  });

  it('derives an action from a select-filter column, with a clear option first', async () => {
    const onBulkSet = vi.fn().mockResolvedValue({ ok: true, db: 1 });
    const cols: Array<ColumnDef<Row>> = [
      {
        key: 'szamlazas',
        label: 'Számlázás',
        type: 'string',
        filterable: true,
        filterVariant: 'select',
        bulkEditable: true,
        enumValues: [{ value: 'havi', label: 'havi' }],
      },
    ];
    const [a] = resolveBulkActions(cols, undefined, onBulkSet, []);
    expect(a?.options).toEqual([
      { value: BULK_CLEAR_VALUE, label: '(üres — törlés)' },
      { value: 'havi', label: 'havi' },
    ]);
    await a?.run(['1'], BULK_CLEAR_VALUE);
    expect(onBulkSet).toHaveBeenCalledWith('szamlazas', ['1'], BULK_CLEAR_VALUE);
  });

  it('prefers bulkOptions over enumValues and skips a select column with no values', () => {
    const base = {
      key: 'munkanem',
      label: 'Munkanem',
      type: 'string' as const,
      filterVariant: 'select' as const,
      bulkEditable: true,
    };
    const [a] = resolveBulkActions(
      [
        {
          ...base,
          enumValues: [{ value: 'x', label: 'x' }],
          bulkOptions: [{ value: 'y', label: 'y' }],
        },
      ],
      undefined,
      vi.fn(),
      []
    );
    expect(a?.options?.map((o) => o.value)).toEqual([BULK_CLEAR_VALUE, 'y']);
    expect(resolveBulkActions([base], undefined, vi.fn(), [])).toEqual([]);
  });

  it('does not offer a clear option on a plain enum column', () => {
    const [a] = resolveBulkActions(columns, undefined, vi.fn(), []);
    expect(a?.options?.some((o) => o.value === BULK_CLEAR_VALUE)).toBe(false);
  });

  it('keeps an option-less action as a plain button', () => {
    const [a] = resolveBulkActions(
      columns,
      [{ key: 'x', label: 'Archiválás', run: vi.fn() }],
      undefined,
      []
    );
    expect(a?.options).toBeUndefined();
  });
});

describe('bulkConfirmText', () => {
  it('fills {n} in a custom text', () => {
    expect(bulkConfirmText('Törölsz {n} sort?', 3, 'x')).toBe('Törölsz 3 sort?');
  });
  it('has a default text with the chosen option', () => {
    expect(bulkConfirmText(undefined, 2, 'Státusz módosítása', 'B')).toContain('2 kijelölt sor');
  });
});
