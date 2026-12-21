/**
 * Engine data a running system needs after an upgrade, pre-filled once per process: e-mail
 * templates added since the setup wizard ran. Seeding creates only what is missing.
 */
import { seedEngineMailTemplates } from '@crm/admin';

let kesz = false;

export function ensureCoreBootstrapped(): void {
  if (kesz) return;
  kesz = true;
  void seedEngineMailTemplates().catch((e) => console.error('E-mail sablonok pótlása', e));
}
