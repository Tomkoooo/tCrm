import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import {
  filterSearchOptions,
  layoutClasses,
  parseSelectChildren,
  selectedLabel,
  stepActive,
  type SearchSelectOption,
} from './search-select';

const opts: SearchSelectOption[] = [
  { value: '', label: 'Később adom meg' },
  { value: 'a', label: 'Kovács Árpád' },
  { value: 'b', label: 'Nagy Béla', disabled: true },
  { value: 'c', label: 'Szabó Éva' },
];

describe('parseSelectChildren', () => {
  it('reads options, arrays, fragments and optgroups', () => {
    const tree = [
      createElement('option', { key: 'e', value: '' }, 'Válassz'),
      [1, 2].map((n) => createElement('option', { key: n, value: `v${n}` }, `Név ${n}`)),
      createElement('optgroup', { key: 'g', label: 'Csoport' }, [
        createElement('option', { key: 'x', value: 'x' }, 'X'),
      ]),
    ];
    expect(parseSelectChildren(tree)).toEqual([
      { value: '', label: 'Válassz', group: undefined, disabled: undefined },
      { value: 'v1', label: 'Név 1', group: undefined, disabled: undefined },
      { value: 'v2', label: 'Név 2', group: undefined, disabled: undefined },
      { value: 'x', label: 'X', group: 'Csoport', disabled: undefined },
    ]);
  });

  it('uses the text as value when an option has none', () => {
    expect(parseSelectChildren(createElement('option', null, 'Szöveg'))[0]?.value).toBe('Szöveg');
  });
});

describe('filterSearchOptions', () => {
  it('returns everything for an empty query', () => {
    expect(filterSearchOptions(opts, '  ')).toHaveLength(4);
  });
  it('ignores accents, case and word order', () => {
    expect(filterSearchOptions(opts, 'arpad kov').map((o) => o.value)).toEqual(['a']);
    expect(filterSearchOptions(opts, 'EVA').map((o) => o.value)).toEqual(['c']);
  });
  it('matches the group heading too', () => {
    const grouped = [{ value: '1', label: 'Egy', group: 'Telephely' }];
    expect(filterSearchOptions(grouped, 'telep')).toHaveLength(1);
  });
  it('finds nothing for an unknown fragment', () => {
    expect(filterSearchOptions(opts, 'zzz')).toEqual([]);
  });
});

describe('selectedLabel', () => {
  it('returns the label of the value, empty when unknown', () => {
    expect(selectedLabel(opts, 'c')).toBe('Szabó Éva');
    expect(selectedLabel(opts, 'nincs')).toBe('');
  });
});

describe('stepActive', () => {
  it('skips disabled options and wraps', () => {
    expect(stepActive(opts, 1, 1)).toBe(3);
    expect(stepActive(opts, 3, 1)).toBe(0);
    expect(stepActive(opts, 0, -1)).toBe(3);
  });
  it('returns -1 for an empty list', () => {
    expect(stepActive([], -1, 1)).toBe(-1);
  });
});

describe('layoutClasses', () => {
  it('keeps only the sizing and flex classes', () => {
    expect(layoutClasses('border-input h-9 w-auto flex-1 sm:col-span-2 px-3')).toBe(
      'w-auto flex-1 sm:col-span-2'
    );
    expect(layoutClasses(undefined)).toBe('');
  });
});
