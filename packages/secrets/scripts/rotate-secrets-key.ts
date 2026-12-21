/**
 * Re-encrypts the stored secrets under the current SECRETS_ENCRYPTION_KEY.
 *
 *   MONGODB_URI=… SECRETS_ENCRYPTION_KEY=<new> SECRETS_ENCRYPTION_KEYS_OLD=<old> \
 *     pnpm --filter @crm/secrets rotate-key            # dry run
 *   … pnpm --filter @crm/secrets rotate-key --apply    # writes
 *
 * Back up the database first. The environment is taken as given: no .env file is loaded.
 */
import mongoose from 'mongoose';
import { rotateSecrets } from '../src/rotate';

async function main() {
  const apply = process.argv.includes('--apply');
  const { total, outdated, unreadable } = await rotateSecrets({ apply });
  console.log(`${total} values, ${outdated} not under the current key.`);
  if (unreadable.length > 0) {
    console.error(`Unreadable, nothing was written:\n  ${unreadable.join('\n  ')}`);
    process.exitCode = 1;
  } else if (outdated > 0) {
    console.log(apply ? 'Re-encrypted.' : 'Dry run: add --apply to re-encrypt.');
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
