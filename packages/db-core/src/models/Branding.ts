import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IBranding extends Document {
  _id: Types.ObjectId;
  appName: string;
  companyName: string;
  faviconId?: Types.ObjectId;
  logoId?: Types.ObjectId;
  loginBackgroundId?: Types.ObjectId;
  loginTitle: string;
  loginSubtitle: string;
  footerText: string;
  /** Admin-chosen role colours (`#rrggbb`), see `@crm/lib/theme`; absent = stylesheet defaults. */
  theme?: Record<string, string> | null;
  /** Company data for documents, see `../company-data`. */
  cegNev?: string;
  cegCim?: string;
  cegAdoszam?: string;
  cegCegjegyzekszam?: string;
  cegTelefon?: string;
  cegEmail?: string;
  cegWeboldal?: string;
  cegBankszamla?: string;
  cegIban?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BrandingSchema = new Schema<IBranding>(
  {
    appName: { type: String, required: true, default: 'tCrm' },
    companyName: { type: String, required: true, default: 'Belső CRM' },
    faviconId: { type: Schema.Types.ObjectId, ref: 'Media' },
    logoId: { type: Schema.Types.ObjectId, ref: 'Media' },
    loginBackgroundId: { type: Schema.Types.ObjectId, ref: 'Media' },
    loginTitle: { type: String, required: true, default: 'Sign in to tCrm' },
    loginSubtitle: {
      type: String,
      required: true,
      default: 'Enter your credentials to access the CRM',
    },
    footerText: {
      type: String,
      required: true,
      default: '© 2026 tCrm. Minden jog fenntartva.',
    },
    theme: { type: Schema.Types.Mixed },
    cegNev: { type: String, trim: true },
    cegCim: { type: String, trim: true },
    cegAdoszam: { type: String, trim: true },
    cegCegjegyzekszam: { type: String, trim: true },
    cegTelefon: { type: String, trim: true },
    cegEmail: { type: String, trim: true },
    cegWeboldal: { type: String, trim: true },
    cegBankszamla: { type: String, trim: true },
    cegIban: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Branding =
  (mongoose.models.Branding as mongoose.Model<IBranding>) ||
  mongoose.model<IBranding>('Branding', BrandingSchema);
