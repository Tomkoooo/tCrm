# tCrm — Project plan

**Pair with:** [ARCHITECTURE.md](./ARCHITECTURE.md)

## Phases

| Phase | Content | State |
|-------|---------|-------|
| 0–1 | Engine (auth, RBAC, admin), inventory | live |
| 2 | Logistics, builds, vehicles | live |
| 3 | Job-first HR, schedules (beosztás) | live |
| 4 | Engine template 1.9.0: UI kit, Titoktár package, tasks and notifications | on `tcon/template-1.9.0`, not merged |
| later | Offers, bookkeeping | only when asked |

## Decisions

Numbered, never renumbered. Code and docs refer to them as `#NN`.
All of the following date from the template 1.9.0 update (December 2026).

1. **Module boundaries** — the facade / no-exported-model rule applies to new modules only. The
   older ones keep their models and repositories in `@crm/db-core`; moving them is out of
   proportion for this update. The same for `client` / `validation` / `columns` barrels.
2. **eslint-plugin-boundaries** — not added; the template marks it as planned, not mandatory.
3. **`SECRETS_ENCRYPTION_KEY`** — falls back to `AUTH_SECRET` with a warning. Open: making it
   required could lock existing secrets.
4. **Scheduled job** — none. Every notification follows a user action.
5. **Module steps as linked tasks** — only Feladat flows use linked tasks. Open: whether leave
   requests, logistics jobs and the like should create tasks.
6. **Protected files** — only task attachments own them today; other media stays public by link.
7. **Production stack** — keeps `env_file: apps/crm/.env.local`; the template's
   `docker/portainer.stack.yml` with an `environment:` block was not adopted ([DEPLOY.md](./DEPLOY.md)).
8. **Detail line tables** of one record stay plain `Table`; every list is a `DataTable`.
