// @vitest-environment node
// pdfmake loads its fonts from disk, which fails under jsdom.
import { describe, expect, it } from 'vitest';
import { companyBlock, documentCompany, documentFooter } from './company';
import { renderPdf } from './render';

const company = documentCompany(
  { companyName: 'Példa CRM' },
  { cegNev: 'Példa Kft.', cegAdoszam: '12345678-2-41' }
);

describe('pdf support', () => {
  it('heads a document with the legal name and the filled company data only', () => {
    const block = JSON.stringify(companyBlock(company));
    expect(block).toContain('Példa Kft.');
    expect(block).toContain('Adószám: 12345678-2-41');
    expect(block).not.toContain('IBAN');
    expect(block).not.toContain('Példa CRM');
  });

  it('renders a PDF file with the bundled font', async () => {
    const pdf = await renderPdf(company, (c) => ({
      content: [companyBlock(c), 'Árvíztűrő tükörfúrógép'],
      footer: documentFooter(c, 'T-1'),
    }));
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.length).toBeGreaterThan(1000);
  }, 30_000);

  it('drops a logo it cannot read instead of failing', async () => {
    const broken = { ...company, logo: { image: 'data:image/png;base64,bm90IGEgcG5n' } };
    const pdf = await renderPdf(broken, (c) => ({ content: [companyBlock(c)] }));
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  }, 30_000);
});
