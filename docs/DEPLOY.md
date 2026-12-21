# Deploy and operations

A push to `main` builds and publishes `ghcr.io/tomkoooo/tcrm/crm:main`; WUD watches the tag
(manual update strategy). The stack files read `apps/crm/.env.local` (#7 in
[PROJECT_PLAN.md](./PROJECT_PLAN.md)); `docker-compose.portainer.example.yml` is the model.

## Environment

See `.env.example`. Required: `MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL`, `APP_URL`; `SMTP_*` for
mail. Recommended: `SECRETS_ENCRYPTION_KEY`. Optional: `VAPID_*` (otherwise a key pair is
generated and kept in the database).

## First deploy of the template 1.9.0 update

- [ ] Back up the database first.
- [ ] Set `SECRETS_ENCRYPTION_KEY` (safe on a system that ran on the fallback; see `.env.example`).
- [ ] Add the `healthcheck` of the example stack to the real stack, **after** the new image is
      running (the old image has no `/api/health`, so it would report unhealthy).
- [ ] Admin → Szerepkörök → **Baseline jogosultságok szinkronizálása**, then grant the new keys as
      needed: `feladat:read`, `jelzes:kuld`, `secrets:*`.
- [ ] Admin → Arculat: fill in the company data used on documents.
- [ ] Check that sign-in, a task with an attachment and a Titoktár value work.

## Health

`GET /api/health` → `{ "ok": true }`, no session, no database call. Point the uptime monitor at it.
Failures of best-effort work (push, e-mail, hooks) are only in the container log.

## Backup

- The MongoDB database holds everything, including uploaded files (GridFS) and, without `VAPID_*`,
  the push keys. Dump it regularly (`mongodump --gzip --archive=…`) and keep a copy off the host.
- Keep `SECRETS_ENCRYPTION_KEY` and `AUTH_SECRET` separately from the dump. Without the key the
  stored secrets cannot be read.
- Try a restore into an empty database from time to time.
- Never commit dumps (`/backups/` is ignored).
