import { describe, expect, it } from 'vitest';
import { dokumentumCegnev } from './company-data';

describe('dokumentumCegnev', () => {
  it('prints the legal name, not the sidebar line', () => {
    expect(dokumentumCegnev({ cegNev: 'Példa Kft.', companyName: 'Példa CRM' })).toBe('Példa Kft.');
  });

  it('falls back to the sidebar line when the legal name is empty', () => {
    expect(dokumentumCegnev({ cegNev: '  ', companyName: 'Példa CRM' })).toBe('Példa CRM');
    expect(dokumentumCegnev({ companyName: 'Példa CRM' })).toBe('Példa CRM');
  });
});
