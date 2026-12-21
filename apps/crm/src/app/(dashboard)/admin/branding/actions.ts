'use server';

import { revalidatePath } from 'next/cache';
import { requirePermission } from '@crm/auth';
import {
  COMPANY_DATA_FIELDS,
  getBranding,
  getCompanyData,
  updateBranding,
  type CompanyData,
} from '@crm/db-core';
import { brandingUpdateSchema } from '@crm/admin/validation';
import { THEME_ROLES, validateTheme, type ThemeColors } from '@crm/lib/theme';

export type BrandingFormState =
  | { success: false; fieldErrors?: Record<string, string[]>; message?: string }
  | { success: true; message?: string };

export async function getBrandingForAdmin() {
  await requirePermission('admin:access');
  return getBranding();
}

export async function getCompanyDataForAdmin() {
  await requirePermission('admin:access');
  return getCompanyData();
}

export async function updateBrandingAction(
  _prev: BrandingFormState,
  formData: FormData
): Promise<BrandingFormState> {
  await requirePermission('admin:access');

  const company: Record<string, string> = {};
  for (const { key } of COMPANY_DATA_FIELDS) {
    const value = formData.get(key);
    if (typeof value === 'string') company[key] = value;
  }

  const parsed = brandingUpdateSchema.safeParse({
    ...company,
    appName: formData.get('appName'),
    companyName: formData.get('companyName'),
    loginTitle: formData.get('loginTitle'),
    loginSubtitle: formData.get('loginSubtitle'),
    footerText: formData.get('footerText') ?? '',
    faviconId: formData.get('faviconId') ?? undefined,
    logoId: formData.get('logoId') ?? undefined,
    loginBackgroundId: formData.get('loginBackgroundId') ?? undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: 'Ellenőrizze a mezőket.',
    };
  }

  // Role colours: every role is checked against its colour rule by the theme engine.
  let theme: ThemeColors | null | undefined;
  if (formData.get('themeReset') === '1') {
    theme = null;
  } else if (formData.get('theme_primary')) {
    theme = Object.fromEntries(
      THEME_ROLES.map((r) => [
        r,
        String(formData.get(`theme_${r}`) ?? '')
          .trim()
          .toLowerCase(),
      ])
    ) as ThemeColors;
    const themeErrors = validateTheme(theme);
    if (Object.keys(themeErrors).length > 0) {
      return {
        success: false,
        fieldErrors: Object.fromEntries(
          Object.entries(themeErrors).map(([k, v]) => [`theme_${k}`, [v]])
        ),
        message: 'A színek között hibás van — nézd meg a Színek szakaszt.',
      };
    }
  }

  const data = parsed.data;
  const companyData: CompanyData = {};
  for (const { key } of COMPANY_DATA_FIELDS) companyData[key] = data[key];

  await updateBranding({
    ...companyData,
    ...(theme !== undefined && { theme }),
    appName: data.appName,
    companyName: data.companyName,
    loginTitle: data.loginTitle,
    loginSubtitle: data.loginSubtitle,
    footerText: data.footerText || '© 2026 tCrm. Minden jog fenntartva.',
    faviconId: data.faviconId ?? null,
    logoId: data.logoId ?? null,
    loginBackgroundId: data.loginBackgroundId ?? null,
  });

  revalidatePath('/', 'layout');
  revalidatePath('/admin/branding');

  return { success: true, message: 'Arculat mentve.' };
}
