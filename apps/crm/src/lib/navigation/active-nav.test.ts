import { describe, expect, it } from 'vitest';
import { isNavChildActive, isNavItemActive, resolveActiveNavHref } from './active-nav';

const inventoryHrefs = [
  '/inventory/dashboard',
  '/inventory',
  '/inventory/count',
  '/inventory/builds',
  '/inventory/categories',
  '/inventory/suppliers',
];

describe('resolveActiveNavHref', () => {
  it('prefers the longest matching href', () => {
    expect(resolveActiveNavHref('/inventory/builds', inventoryHrefs)).toBe('/inventory/builds');
    expect(resolveActiveNavHref('/inventory/builds/new', inventoryHrefs)).toBe('/inventory/builds');
    expect(resolveActiveNavHref('/inventory/dashboard', inventoryHrefs)).toBe(
      '/inventory/dashboard'
    );
    expect(resolveActiveNavHref('/inventory/count', inventoryHrefs)).toBe('/inventory/count');
    expect(resolveActiveNavHref('/inventory/100003301', inventoryHrefs)).toBe('/inventory');
    expect(resolveActiveNavHref('/inventory', inventoryHrefs)).toBe('/inventory');
  });

  it('returns null when nothing matches', () => {
    expect(resolveActiveNavHref('/logistics', inventoryHrefs)).toBeNull();
  });
});

describe('isNavItemActive', () => {
  it('marks only one sibling active at a time', () => {
    const pathname = '/inventory/builds';
    expect(isNavItemActive(pathname, '/inventory/builds', inventoryHrefs)).toBe(true);
    expect(isNavItemActive(pathname, '/inventory', inventoryHrefs)).toBe(false);
    expect(isNavItemActive(pathname, '/inventory/dashboard', inventoryHrefs)).toBe(false);
  });
});

describe('isNavChildActive', () => {
  const q = (s: string) => new URLSearchParams(s);
  const href = '/inventory/builds?f.status=draft';

  it('matches the path and every param of the link, ignoring other params', () => {
    expect(isNavChildActive('/inventory/builds', q('page=2&f.status=draft'), href)).toBe(true);
  });

  it('does not match another filter value, no filter or another path', () => {
    expect(isNavChildActive('/inventory/builds', q('f.status=done'), href)).toBe(false);
    expect(isNavChildActive('/inventory/builds', q(''), href)).toBe(false);
    expect(isNavChildActive('/inventory', q('f.status=draft'), href)).toBe(false);
  });
});
