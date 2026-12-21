/**
 * Company data printed on documents (PDF header, printed sheets). Pure and client-safe.
 * Deliberately not part of `BrandingSettings`: that object reaches the browser on every page,
 * the login page included.
 */
export const COMPANY_DATA_FIELDS = [
  { key: 'cegNev', label: 'Cég jogi neve', max: 160 },
  { key: 'cegCim', label: 'Cím', max: 200 },
  { key: 'cegAdoszam', label: 'Adószám', max: 40 },
  { key: 'cegCegjegyzekszam', label: 'Cégjegyzékszám', max: 40 },
  { key: 'cegTelefon', label: 'Telefon', max: 60 },
  { key: 'cegEmail', label: 'E-mail', max: 160 },
  { key: 'cegWeboldal', label: 'Weboldal', max: 160 },
  { key: 'cegBankszamla', label: 'Bankszámlaszám', max: 80 },
  { key: 'cegIban', label: 'IBAN', max: 60 },
] as const;

export type CompanyDataKey = (typeof COMPANY_DATA_FIELDS)[number]['key'];
export type CompanyData = Partial<Record<CompanyDataKey, string>>;

/** The name printed on documents: the legal name, else the sidebar's company line. */
export function dokumentumCegnev(b: { cegNev?: string; companyName: string }): string {
  return b.cegNev?.trim() || b.companyName;
}
