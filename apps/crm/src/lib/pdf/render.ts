// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- importers need these types too
/// <reference path="./pdfmake.d.ts" />
/**
 * Server-side PDF rendering. A route handler checks the permission, builds the definition from
 * stored values and returns the bytes `inline` with `Cache-Control: private, no-store`.
 */
import { Types } from 'mongoose';
import pdfmake from 'pdfmake';
import roboto from 'pdfmake/fonts/Roboto';
import { connectDB, getBranding, getCompanyData, getUploadsBucket, Media } from '@crm/db-core';
import { documentCompany, type DocumentCompany } from './company';

/** The branding logo in a form pdfmake can draw; `undefined` when there is none. */
async function loadLogo(mediaId?: string): Promise<DocumentCompany['logo']> {
  if (!mediaId || !Types.ObjectId.isValid(mediaId)) return undefined;
  try {
    await connectDB();
    const media = await Media.findById(mediaId).lean().exec();
    // The logo is a public branding asset: a protected file never goes on a document.
    if (!media?.gridFsId || media.hozzaferes === 'vedett') return undefined;
    const type = media.contentType ?? '';
    if (!/^image\/(png|jpe?g|svg\+xml)$/.test(type)) return undefined;
    const chunks: Buffer[] = [];
    const stream = getUploadsBucket().openDownloadStream(new Types.ObjectId(media.gridFsId));
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const buffer = Buffer.concat(chunks);
    return type === 'image/svg+xml'
      ? { svg: buffer.toString('utf8') }
      : { image: `data:${type};base64,${buffer.toString('base64')}` };
  } catch {
    return undefined;
  }
}

/** Branding, company data and logo, as the printed documents want them. */
export async function loadDocumentCompany(): Promise<DocumentCompany> {
  const [branding, data] = await Promise.all([getBranding(), getCompanyData()]);
  return documentCompany(branding, data, await loadLogo(branding.logoId));
}

function render(definition: object): Promise<Buffer> {
  const fontFiles = Object.values(roboto.Roboto);
  pdfmake.setFonts(roboto);
  // Nothing is fetched from the network, and only the bundled fonts are read from disk.
  pdfmake.setUrlAccessPolicy(() => false);
  pdfmake.setLocalAccessPolicy((path) => fontFiles.includes(path));
  return pdfmake.createPdf(definition).getBuffer();
}

/**
 * Renders a document for `company`. `define` is called again without the logo when rendering
 * fails: a logo file pdfmake cannot read must not block the document.
 */
export async function renderPdf(
  company: DocumentCompany,
  define: (company: DocumentCompany) => object
): Promise<Buffer> {
  try {
    return await render(define(company));
  } catch (error) {
    if (!company.logo) throw error;
    return render(define({ ...company, logo: undefined }));
  }
}
