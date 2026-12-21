/**
 * The company part of a printed document, as plain pdfmake nodes. A document builder puts
 * `companyBlock` at the top of its content and uses `documentFooter` as its footer. A real PDF
 * file carries no browser print header, so the system's address never appears on it.
 */
import { dokumentumCegnev, type CompanyData } from '@crm/db-core/company-data';

export type DocumentCompany = Omit<CompanyData, 'cegNev'> & {
  name: string;
  /** PNG/JPEG as a data URL, or SVG markup. */
  logo?: { image: string } | { svg: string };
};

export function documentCompany(
  branding: { companyName: string },
  data: CompanyData,
  logo?: DocumentCompany['logo']
): DocumentCompany {
  const { cegNev, ...rest } = data;
  return { ...rest, name: dokumentumCegnev({ cegNev, companyName: branding.companyName }), logo };
}

export function companyBlock(company: DocumentCompany) {
  const lines = [
    company.cegCim,
    company.cegAdoszam && `Adószám: ${company.cegAdoszam}`,
    company.cegCegjegyzekszam && `Cégjegyzékszám: ${company.cegCegjegyzekszam}`,
    company.cegBankszamla && `Bankszámla: ${company.cegBankszamla}`,
    company.cegIban && `IBAN: ${company.cegIban}`,
    company.cegTelefon,
    company.cegEmail,
    company.cegWeboldal,
  ].filter((line): line is string => Boolean(line));

  return {
    stack: [
      ...(company.logo ? [{ ...company.logo, fit: [160, 50], margin: [0, 0, 0, 8] }] : []),
      { text: company.name, fontSize: 12, bold: true },
      ...lines,
    ],
  };
}

export function documentFooter(company: DocumentCompany, documentId: string) {
  return (page: number, pages: number) => ({
    margin: [40, 18, 40, 0],
    fontSize: 7.5,
    columns: [
      { text: `${company.name} · ${documentId}` },
      { text: `${page} / ${pages}. oldal`, alignment: 'right' },
    ],
  });
}
