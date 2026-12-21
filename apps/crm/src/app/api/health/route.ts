/**
 * Liveness probe for the stack's healthcheck and uptime monitors. Deliberately no database call:
 * a database outage must not restart the container in a loop. Outside the middleware matcher,
 * so it needs no session.
 */
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ ok: true });
}
