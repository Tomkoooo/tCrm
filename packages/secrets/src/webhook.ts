/**
 * Signed inbound webhooks: HMAC-SHA256 over `timestamp.rawBody` with a per-source secret kept in
 * the Titoktár, a time window, a size limit and an idempotency claim. The route does the rest:
 * 401 for anything auth related, 422 for a bad schema, 5xx only when storing failed.
 * No route uses this yet.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { connectDB } from '@crm/db-core';
import { WebhookDelivery } from './models/WebhookDelivery';
import { logSystemSecretUse, systemSecretValueByName } from './system';

export const WEBHOOK_MAX_SKEW_SECONDS = 300;
export const WEBHOOK_MAX_BODY_BYTES = 128 * 1024;

export function webhookSignature(
  secret: string,
  timestamp: string | number,
  rawBody: string
): string {
  return `sha256=${createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest('hex')}`;
}

type SignedRequest = {
  /** Unix seconds, as sent. */
  timestamp: string | null | undefined;
  signature: string | null | undefined;
  rawBody: string;
  nowSeconds?: number;
};

export function webhookSignatureValid(opts: SignedRequest & { secret: string }): boolean {
  const { secret, timestamp, signature, rawBody } = opts;
  if (!secret || !timestamp || !signature || !/^\d{1,12}$/.test(timestamp)) return false;
  const now = opts.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > WEBHOOK_MAX_SKEW_SECONDS) return false;
  const given = signature
    .trim()
    .replace(/^sha256=/i, '')
    .toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(given)) return false;
  const expected = webhookSignature(secret, timestamp, rawBody).slice('sha256='.length);
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(given, 'hex'));
}

export type WebhookAuthResult = { ok: true } | { ok: false; status: 401 | 413 };

/** Checks one call and, only when it is genuine, writes the secret's use to the access log. */
export async function authenticateWebhook(
  opts: SignedRequest & { secretName: string; actor: { id: string; name: string } }
): Promise<WebhookAuthResult> {
  if (Buffer.byteLength(opts.rawBody, 'utf8') > WEBHOOK_MAX_BODY_BYTES) {
    return { ok: false, status: 413 };
  }
  if (!opts.timestamp || !opts.signature) return { ok: false, status: 401 };
  const secret = await systemSecretValueByName(opts.secretName);
  if (!secret || !webhookSignatureValid({ ...opts, secret })) return { ok: false, status: 401 };
  await logSystemSecretUse(opts.secretName, opts.actor);
  return { ok: true };
}

/** `false`: this delivery was already accepted, answer success and do nothing. */
export async function claimWebhookDelivery(source: string, externalId: string): Promise<boolean> {
  await connectDB();
  // Without the unique index two parallel resends would both pass.
  await WebhookDelivery.init();
  try {
    await WebhookDelivery.create({ source, externalId });
    return true;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false;
    throw error;
  }
}

/** Gives the claim back when processing failed, so the sender's retry is accepted. */
export async function releaseWebhookDelivery(source: string, externalId: string): Promise<void> {
  await connectDB();
  await WebhookDelivery.deleteOne({ source, externalId }).exec();
}
