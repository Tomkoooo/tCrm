import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decryptSecret, encryptSecret, isCurrentSecretPayload } from './crypto';

/** The format stored before versioning: `salt:iv:authTag:ciphertext`. */
function unversioned(plain: string, secret: string): string {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', pbkdf2Sync(secret, salt, 100_000, 32, 'sha256'), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return [salt, iv, cipher.getAuthTag(), data].map((b) => b.toString('hex')).join(':');
}

describe('encryptSecret / decryptSecret', () => {
  const prev = process.env.SECRETS_ENCRYPTION_KEY;

  beforeEach(() => {
    process.env.SECRETS_ENCRYPTION_KEY = 'test-master-secret-at-least-32-chars!!';
  });

  afterEach(() => {
    if (prev === undefined) {
      delete process.env.SECRETS_ENCRYPTION_KEY;
    } else {
      process.env.SECRETS_ENCRYPTION_KEY = prev;
    }
  });

  it('round-trips plaintext', () => {
    const plain = 'sk-live-abc123_very-secret';
    const enc = encryptSecret(plain);
    expect(enc.split(':')).toHaveLength(5);
    expect(enc.startsWith('v1:')).toBe(true);
    expect(decryptSecret(enc)).toBe(plain);
  });

  it('produces different ciphertext for same plaintext', () => {
    const a = encryptSecret('same');
    const b = encryptSecret('same');
    expect(a).not.toBe(b);
    expect(decryptSecret(a)).toBe('same');
    expect(decryptSecret(b)).toBe('same');
  });

  it('reads the unversioned format written before this change', () => {
    const old = unversioned('legacy', process.env.SECRETS_ENCRYPTION_KEY!);
    expect(decryptSecret(old)).toBe('legacy');
    expect(isCurrentSecretPayload(old)).toBe(false);
  });

  it('reads a value written with a retired key, and marks it for rotation', () => {
    const enc = encryptSecret('kept');
    const retired = process.env.SECRETS_ENCRYPTION_KEY!;
    process.env.SECRETS_ENCRYPTION_KEY = 'brand-new-master-secret-32-characters!';
    expect(() => decryptSecret(enc)).toThrow();
    process.env.SECRETS_ENCRYPTION_KEYS_OLD = retired;
    expect(decryptSecret(enc)).toBe('kept');
    expect(isCurrentSecretPayload(enc)).toBe(false);
    delete process.env.SECRETS_ENCRYPTION_KEYS_OLD;
  });
});
