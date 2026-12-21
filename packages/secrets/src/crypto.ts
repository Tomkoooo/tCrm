import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LEN = 32;
const IV_LEN = 12;
const SALT_LEN = 16;
const ITERATIONS = 100_000;
const DIGEST = 'sha256';

/** Current cipher format. Payloads without a version prefix are the original, unversioned one. */
const VERSION = 'v1';
const MIN_KEY_LENGTH = 32;

let warnedFallback = false;

function getMasterSecret(): string {
  const dedicated = process.env.SECRETS_ENCRYPTION_KEY?.trim();
  const key = dedicated || process.env.AUTH_SECRET?.trim();
  if (!key || key.length < MIN_KEY_LENGTH) {
    throw new Error(
      'SECRETS_ENCRYPTION_KEY or AUTH_SECRET (min 32 chars) is required for secret encryption'
    );
  }
  if (!dedicated && !warnedFallback) {
    warnedFallback = true;
    console.warn(
      '[secrets] SECRETS_ENCRYPTION_KEY is not set: secrets are encrypted with AUTH_SECRET. Changing AUTH_SECRET would make them unreadable.'
    );
  }
  return key;
}

/** Keys to try when reading: the current one, then the retired ones, then the old fallback. */
function decryptionSecrets(): string[] {
  const retired = (process.env.SECRETS_ENCRYPTION_KEYS_OLD ?? '').split(',');
  const candidates = [getMasterSecret(), ...retired, process.env.AUTH_SECRET ?? ''];
  return [...new Set(candidates.map((k) => k.trim()).filter((k) => k.length >= MIN_KEY_LENGTH))];
}

function deriveKey(secret: string, salt: Buffer): Buffer {
  return pbkdf2Sync(secret, salt, ITERATIONS, KEY_LEN, DIGEST);
}

/** Encrypt plaintext for storage. Returns `v1:salt:iv:authTag:ciphertext` (hex segments). */
export function encryptSecret(plaintext: string): string {
  const salt = randomBytes(SALT_LEN);
  const key = deriveKey(getMasterSecret(), salt);
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [
    VERSION,
    salt.toString('hex'),
    iv.toString('hex'),
    authTag.toString('hex'),
    encrypted.toString('hex'),
  ].join(':');
}

function decryptWith(secret: string, segments: string[]): string {
  const [salt, iv, authTag, data] = segments.map((hex) => Buffer.from(hex, 'hex'));
  const decipher = createDecipheriv(ALGORITHM, deriveKey(secret, salt!), iv!);
  decipher.setAuthTag(authTag!);
  return Buffer.concat([decipher.update(data!), decipher.final()]).toString('utf8');
}

function segmentsOf(payload: string): string[] {
  const parts = payload.split(':');
  if (parts.length === 5 && parts[0] === VERSION) return parts.slice(1);
  if (parts.length === 4) return parts;
  throw new Error('Invalid encrypted secret payload');
}

/** Decrypt a payload produced by `encryptSecret`, in either format. */
export function decryptSecret(payload: string): string {
  const segments = segmentsOf(payload);
  let failure: unknown;
  for (const secret of decryptionSecrets()) {
    try {
      return decryptWith(secret, segments);
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

/** True when the payload is in the current format and opens with the current key. */
export function isCurrentSecretPayload(payload: string): boolean {
  const parts = payload.split(':');
  if (parts.length !== 5 || parts[0] !== VERSION) return false;
  try {
    decryptWith(getMasterSecret(), parts.slice(1));
    return true;
  } catch {
    return false;
  }
}
