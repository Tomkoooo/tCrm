import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvConfig } from '@next/env';
import { ensurePublicUrlEnv } from '@crm/mail/env';
import type { NextConfig } from 'next';

const appDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(appDir, '../..');

// Monorepo: load repo-root `.env` first, then `apps/crm/.env.local` overrides
loadEnvConfig(repoRoot);
loadEnvConfig(appDir);
ensurePublicUrlEnv();

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: 'standalone',
  transpilePackages: [
    '@crm/admin',
    '@crm/auth',
    '@crm/core',
    '@crm/db-core',
    '@crm/feladat',
    '@crm/hr',
    '@crm/inventory',
    '@crm/jelzes',
    '@crm/logistics',
    '@crm/lib',
    '@crm/mail',
    '@crm/media',
    '@crm/rbac',
    '@crm/secrets',
    '@crm/ui',
  ],
  // pdfmake reads its bundled Roboto files from disk at runtime, which file tracing does not see.
  serverExternalPackages: ['mongoose', 'mongodb', 'bcryptjs', 'xlsx', 'pdfmake', 'web-push'],
  outputFileTracingIncludes: {
    '/**/*': ['../../node_modules/.pnpm/pdfmake@*/node_modules/pdfmake/fonts/**/*'],
  },
};

export default nextConfig;
