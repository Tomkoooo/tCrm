# Template gap: tCrm (1.0.0) → tCrm-template 1.9.0

Audit of 2026-12-21, on `origin/main` at `d551c51`, against template chapters `docs/01`–`17` and `templates/`.
The 1.0.0 baseline had never been checked, so baseline gaps are listed next to the changelog items.

The audit is static (reading and searching the code). No page was opened in a browser and nothing ran against a database.

## How to read

- **Ref** prefixes: `tpl:` = `/Users/admin/programing/tCrm-templete`, `rp:` = RecPlus `origin/tcon/integration-20261204105632`,
  `sir:` = SIRONIC infra `origin/main`. Read `rp:` and `sir:` with `git show`.
- `apps/erp` and `@erp/*` in the template and references mean `apps/crm` and `@crm/*` here.
- **Size:** S = up to half a day of edits in one area, M = several files or a new component, L = new package or wide refactor.
- **Status** is filled in by the cards (`done` / `skipped: reason`). T-7 checks that no row is left empty.

## Baseline before any change

| Check | Result |
|-------|--------|
| `pnpm lint` | pass (4 warnings, 0 errors) |
| `pnpm typecheck` | pass |
| `pnpm test` | **fails on this host only**: `@crm/auth` and `@crm/hr` integration suites, `mongod` 8.x aborts with `SIGABRT` (macOS 12.6, x86_64). With MongoDB 7.0.14: auth 13/13, hr 97/97 |
| `verify-button-aschild`, `verify-rsc-function-props` | pass |
| `pnpm build` | pass |

**How to run the checks on this host** (updated by T-7):

```sh
export PATH="$HOME/.local/node22/bin:$PATH"
mv apps/crm/.env.local apps/crm/.env.local.tcon-hold  # it points at production
tcon job -- pnpm preflight
mv apps/crm/.env.local.tcon-hold apps/crm/.env.local  # always restore, also after a failure
```

`next build` loads `apps/crm/.env.local`, so keep it moved aside for `preflight` **and** for `git push`
(the pre-push hook runs `preflight`).

The repo's commitlint accepts `T-<n>: …` headers (up to 100 characters) since T-1, next to conventional ones.

## T-3 — UI, DataTable, design tokens (chapters 06, 07, 08, 12; changelog 1.1.0, 1.2.0, 1.8.1)

| # | Missing | Ch. | Reference | Size | Status |
|---|---------|-----|-----------|------|--------|
| 3.1 | `--card-header` token, `<CardHeader band>`, `Panel`, `Section` (1.1.0) | 06 §3 | `rp:packages/ui/src/globals.css`, `components/card.tsx` | S | done |
| 3.2 | `SearchSelect` / `SearchMultiSelect`; 45 native `<select>` in 27 files (25 app, `media-library-panel`, `data-table-root`) (1.2.0) | 08 §5 | `rp:packages/ui/src/components/search-select.tsx` | L | done: also the selects inside the DataTable |
| 3.3 | `verify-native-select.mjs` guard in `scripts/`, `preflight` and CI (1.2.0) | 12 §2 | `tpl:templates/scripts/verify-native-select.mjs` | S | done: scans `apps/crm/src` and every `packages/*/src` |
| 3.4 | DataTable bulk actions: `bulkActions`, `onBulkSet`, `bulkEditable`, `runBulk` cap 200 (1.2.0). Only `inventory-table` has its own selection today | 07 §6 | `rp:packages/ui/src/components/data-table/bulk-actions.ts`, `apps/erp/src/lib/bulk.ts` | M | done: movements, reservations, jobs; `onBulkSet` is available, no list needs it yet |
| 3.5 | Whole-row click and keyboard opening, controls inside do not trigger it, `rowHref` may return `undefined` (1.2.0) | 07 §6 | `rp:…/data-table/row-click.ts` | M | done |
| 3.6 | Status tone tokens `success/warning/danger/info/note` (+ `-soft`, `-border`, `-foreground`); none exist in `globals.css` | 06 §4 | `rp:packages/ui/src/globals.css` | S | done |
| 3.7 | Table colour rules: `*_TONES` + `*_LABELS` per module, `badgeTones`, `rowIssues` and issue icon for dated lists (1.2.0) | 07 §9b | `rp:…/data-table/issue-icon.tsx`, `types.ts` | M | done: `apps/crm/src/lib/table/`; row issues on invitations and vehicles (vehicle due dates are now columns) |
| 3.8 | Raw palette classes (`text-red-500` and similar) in 26 files, replace with tokens | 06 §2 | — | M | done |
| 3.9 | Sidebar sub-menus (`children`, `isNavChildActive`), also in the header menu search (1.2.0) | 08 §9 | `rp:apps/erp/src/components/sidebar-nav-group.tsx`, `lib/navigation/active-nav.ts` | M | done: `children` supported, no menu item uses it yet; skipped the header menu search part, tCrm has no menu search |
| 3.10 | Root `app/loading.tsx` exists: remove it, add the guard test (1.8.1) | 08 | `sir:apps/erp/src/lib/gyoker-loading.test.ts` | S | done |
| 3.11 | DataTable export (Excel / print, all pages, `exportValue`, `exportTitle`) | 07 §9 | `rp:…/data-table/table-export.ts` | L | done |
| 3.12 | List memory (`list-memory.ts`, `ListBackLink`), column width resize | 07 §8 | `rp:…/data-table/list-memory.ts`, `list-back-link.tsx` | M | done |
| 3.13 | Accent- and word-order-independent search (`text-match.ts`), `formatDateCell` in Europe/Budapest, `select` filter variant | 07 §3, §8b | `rp:…/data-table/text-match.ts`, `format-cell.ts`, `select-filter.tsx` | M | done: in the kit, no column uses the `select` filter variant yet |
| 3.14 | Raw `<Table>` lists outside `DataTable`: `admin/warehouses/[id]`, `inventory/[sku]`, `hr/me` schedule, `logistics/movements/[id]`, `secret-items-panel`. Convert real lists; detail line tables may stay with a note | 07 | — | M | skipped: all are detail line tables of one record (the schedule has per-row actions), they stay as `Table` |
| 3.15 | Native `confirm()` (7 places): own confirm `Dialog` | 10 §8 | — | S | done: `useConfirm` in `@crm/ui` |
| 3.16 | Screen export button in the header (`ElementExportMenu`), `@media print` rules | 06 §9, 08 §8 | `rp:packages/ui/src/components/export/`, `globals.css` | M | done |
| 3.17 | Theme engine: admin-editable brand colours (`Branding.theme`, `@erp/core/theme`, live preview) | 06 §8 | `sir:packages/core/src/theme.ts`, `…/admin/branding/_components/theme-editor.tsx` | M | done: engine in `@crm/lib/theme` (move to `@crm/core` with 6.1 if wanted); colours apply only after a theme is saved |

## T-4 — RBAC and auth (chapters 04, 05; changelog 1.2.0 RolePreview, 1.8.1 sync)

| # | Missing | Ch. | Reference | Size | Status |
|---|---------|-----|-----------|------|--------|
| 4.1 | `RolePreview` where roles are assigned (user form, invite), role summary with active member count, effective rights by module (1.2.0) | 05 §9 | `rp:apps/erp/src/app/(dashboard)/admin/users/_components/role-preview.tsx` | M | done: user form and invite form, plus member counts and `#role-<key>` anchors on the permissions page. Also fixed: saving a user dropped direct rights in closed groups, and the own / last admin account could not be saved |
| 4.2 | `ensurePermissionsSyncedOnce` only sets a flag after the sync, so parallel first requests can both insert a new key (E11000). Share one in-flight promise, add the test (1.8.1) | 05 §4 | `sir:packages/rbac/src/bootstrap.ts`, `bootstrap.test.ts` | S | done |
| 4.3 | **Disabled account keeps access:** `getCurrentUser` / `requireAuth` do not check `isActive`. Permissions go empty, but ownership pages (`/account`, `/hr/me`) stay reachable while the JWT lives (up to 180 days). Add `session.user.active` and `/fiok-letiltva` | 04 §4 | `rp:apps/erp/src/app/(auth)/fiok-letiltva/`, `packages/auth/src/` | M | done: also the product image route |
| 4.4 | `getAccountData(userId)` is exported from a `'use server'` file, takes any user id and has no check. Move it out of the action file (own-record reads take no id) | 05 §6 | — | S | done: `apps/crm/src/lib/account-data.ts` |
| 4.5 | Other helpers exported from `'use server'` files (`requireLogisticsRead/Write`, `getLogisticsActor`, `requireJobActor`, `buildScopedProductFilter`, `getEditableWarehousesForInventory`): review and move to plain server modules | 05 §5 | — | S | done: unused logistics helpers removed, `requireJobActor` no longer exported, `warehouse-scope.ts` is a plain module |
| 4.6 | Integration test for the sync (admin gets every key, `viewer` merges) | 05 §11 | `sir:packages/rbac/src/bootstrap.test.ts` | S | done |

Conforming already: permission keys as data, `PermissionModule` registry, `admin` recomputed on sync, page and action
gates (all dashboard pages gate themselves; `inventory/import` is only a redirect), setup wizard, invitations, password reset.

## T-5 — Company data, documents, Titoktár, media, mail (chapters 10, 11; changelog 1.6.0–1.8.0)

| # | Missing | Ch. | Reference | Size | Status |
|---|---------|-----|-----------|------|--------|
| 5.1 | Branding `cegCim`, `cegAdoszam`, `cegTelefon`, `cegEmail`, `cegBankszamla` + admin section (1.6.0) | 11 §4 | `sir:packages/db-core/src/branding.ts`, `…/admin/branding/` | M | done: `getCompanyData()`, kept out of the browser-visible branding |
| 5.2 | Legal name `cegNev`, `cegCegjegyzekszam`, `cegWeboldal`, `cegIban`, `dokumentumCegnev` (1.8.0) | 11 §4 | `sir:packages/db-core/src/torzsadatok.ts` | S | done |
| 5.3 | pdfmake document pattern (`serverExternalPackages`, font tracing, access policy, node-environment test). Engine support and test only, no invented customer document | 11 §4, 15 §2 | `sir:packages/ertekesites/src/ajanlat-pdf.ts`, `apps/erp/src/lib/ajanlat-pdf.ts` | M | done: support in `apps/crm/src/lib/pdf/` with a test; tCrm has no printed document |
| 5.4 | `systemSecretValueByName` / `logSystemSecretUse`, HMAC + time window + idempotency (1.7.0). No inbound webhook exists: library and tests only | 10 §10 | `sir:packages/secrets/src/system.ts`, `packages/partner/src/web-leads.ts` | M | done: library and tests only (`@crm/secrets`); tCrm has no inbound webhook |
| 5.5 | Titoktár as its own package `@crm/secrets` with a facade (today split over `db-core`, `lib`, `admin`, app actions). Decide with 5.4, which needs a home | 10 §9 | `sir:packages/secrets/` | L | done: `packages/secrets`, app calls go through its facade |
| 5.6 | Access log for reveal / copy / change / share | 10 §8.3 | `sir:packages/secrets/` | M | done: also create, delete and machine use; shown to owner and `secrets:manage` |
| 5.7 | Versioned cipher format (`v1:`), key rotation script. The old format must stay readable; **no re-encryption of real data in this update** | 10 §8.2 | — | M | done: `v1:` format, `SECRETS_ENCRYPTION_KEYS_OLD`, `rotate-key` script (dry run by default); not run on any real data |
| 5.8 | `SECRETS_ENCRYPTION_KEY` falls back to `AUTH_SECRET`. Making it required **can lock existing secrets** if production relies on the fallback: a product decision, default is to keep the fallback and warn | 10 §8.1 | — | S | done: fallback kept, warns at first use (making the key required stays a product decision) |
| 5.9 | Clipboard clearing after 30 s; per-share read / edit level | 10 §8.4, §8.6 | — | S / M | done: shares may be marked read-only, existing ones keep editing |
| 5.10 | Protected media: `hozzaferes: 'vedett'`, resolver registry, `/api/media/vedett`. `/api/media/[id]/file` is public for every file | 11 §2 | `rp:packages/media/src/access.ts`, `apps/erp/src/lib/vedett-media.ts` | L | done: no entity type owns protected files yet (T-6 registers `feladat`) |
| 5.11 | Office documents as protected attachments only (depends on 5.10; T-6 chat attachments use it) | 11 §1 | `rp:packages/media/src/upload-constraints.ts` | S | done |

Conforming already: GridFS library with hash dedup and `usages[]`, DB mail templates with an admin editor, `sendTemplatedEmail`.
Order: **5.10 and 5.11 are needed by T-6** for task attachments.

## T-6 — Feladat and jelzés (chapter 09; changelog 1.3.0–1.5.0, 1.9.0)

Nothing of chapter 09 exists here.

| # | Missing | Ch. | Reference | Size | Status |
|---|---------|-----|-----------|------|--------|
| 6.1 | `@crm/core`: step vocabulary, domain events, shared DTOs (`TaskRef`) | 02 §4, 09 §3 | `rp:packages/core/src/` | M | done: `@crm/core` (step vocabulary, domain events, `TaskRef`); the theme engine stays in `@crm/lib` |
| 6.2 | `@crm/feladat`: tasks, groups, forwarding, linked tasks, free flows, categories | 09 §1–3 | `rp:packages/feladat/src/` | L | done: `@crm/feladat`; view-all key is `feladat:read`; default categories are tCrm’s; record references (T-48) have no UI, tCrm has no global search |
| 6.3 | Task chat with mentions and read receipts | 09 §4 | `rp:packages/feladat/src/api-uzenet.ts`, `uzenet.ts` | M | done |
| 6.4 | Refusing a closed task, chat stays writable on `lezarva` (1.3.0) | 09 §1, §4 | `rp:packages/feladat/src/api.ts` | S | done |
| 6.5 | Participant `ertesul` + `kapcsolodas`, `tobbiekVisszavonva` (1.4.0) | 09 §2, §4 | `rp:packages/feladat/src/api-uzenet.ts` | M | done |
| 6.6 | Group linked task `felelosIds`, `kiveveFelelosId` (1.5.0) | 09 §2 | `rp:packages/feladat/src/api.ts` | S | done: in the engine and its tests; no tCrm module step uses it yet |
| 6.7 | `@crm/jelzes`: bell, unread count, broadcast | 09 §6 | `rp:packages/jelzes/src/` | M | done: `@crm/jelzes` |
| 6.8 | Web push (VAPID, subscriptions, service worker push handler), e-mail opt-in and its templates | 09 §6 | `rp:apps/erp/src/lib/{push,push-kulcs,jelzes,ertesites-email}.ts` | M | done: VAPID key from env or generated into the DB, three e-mail templates seeded at start |
| 6.9 | Teendőim feed with `listMyAssignments` for HR and logistics | 09 §5 | `rp:apps/erp/src/lib/teendo-feed.ts`, `teendo.ts` | M | done: leave and schedule-change requests for those who decide them, open logistics jobs for the assigned employee |
| 6.10 | Wiring: `core-bootstrap`, `feladat-kapcsolat`, `kapcsolat-allapot`, permissions, sidebar counters, Dockerfile and `transpilePackages` entries, help articles, tests | 09 §7, 14 | `rp:apps/erp/src/lib/` | M | done: only Feladat-folyamat is wired into `feladat-kapcsolat`; turning tCrm module steps into linked tasks is a product decision |
| 6.11 | Scheduled job (1.9.0), **only** if something here must notify without a page load; otherwise record as skipped | 15 §9 | `sir:apps/erp/src/app/api/cron/penzugy/route.ts` | S | skipped: nothing here has to notify without a page load, every notification follows a user action |

## T-7 — Architecture, quality gates, docs, ops (chapters 01–03, 12–17, `templates/`)

| # | Missing | Ch. | Reference | Size | Status |
|---|---------|-----|-----------|------|--------|
| 7.1 | No `CLAUDE.md` at the repo root (rules live in `docs/rules.md` and `.cursor/rules`). Include the SearchSelect and table colour rules | 13 | `tpl:templates/CLAUDE.md` | S || done: `CLAUDE.md` |
| 7.2 | `PROJECT_PLAN.md` with numbered decisions missing; `AGENT_HANDOFF.md` dated 2026-10-05; `ARCHITECTURE.md` to refresh after T-3–T-6 | 13 §6 | `tpl:templates/PROJECT_PLAN.md`, `AGENT_HANDOFF.md` | S || done: `PROJECT_PLAN.md`, handoff, architecture, testing and rules docs refreshed |
| 7.3 | Module boundaries: domain models and repositories sit in `@crm/db-core` and are exported; app code imports them directly; domain packages import `media` / `mail`; no single `xApi` facade per module. Full refactor is out of proportion for this update: recommended `skipped`, record the rule for new modules | 01 §2, 02, 03 | — | L || skipped: full refactor out of proportion; the rule for new modules is in `CLAUDE.md` (decision #1) |
| 7.4 | `client` / `validation` / `columns` barrels per domain package (follows 7.3) | 02 §2 | — | L || skipped: follows 7.3 (decision #1) |
| 7.5 | `eslint-plugin-boundaries` (the template marks it as planned, not mandatory) | 02 §3 | — | M || skipped: planned, not mandatory in the template (decision #2) |
| 7.6 | `test:integration` runs only `@crm/auth`: add the turbo task and run every package | 12, `templates/` | `tpl:templates/root-config/turbo.json`, `package.json` | S || done: turbo task, every package; the old quoted-glob filter matched no file |
| 7.7 | Pin the test MongoDB version so tests run on macOS 12 without the env variables above (e.g. `config.mongodbMemoryServer` in `package.json`) | 12 §7 | — | S || done: MongoDB 7.0.14 pinned in the root `package.json` |
| 7.8 | CI misses `verify-native-select` (with 3.3); build step has few dummy env values; CI file otherwise newer than the template (Node 22, newer actions): keep | 12 §4 | `tpl:templates/ci.yml` | S || done: build env values (the guard was added by 3.3) |
| 7.9 | No `/api/health`, no healthcheck in the stack | 15 §8 | `sir:apps/erp/src/app/api/health/route.ts` | S || done: `/api/health`, healthcheck in both tracked compose files; the real stack needs it after deploy |
| 7.10 | Stack file reads `apps/crm/.env.local`; template expects a `docker/portainer.stack.yml` with an `environment:` block. Changing production deploy config needs care: document rather than switch | 15 §3–4 | `sir:docker/portainer.stack.yml` | S || skipped: the production stack is not changed by this update, documented in `DEPLOY.md` (decision #7) |
| 7.11 | `.env.example`: add new variables (VAPID, `CRON_SECRET` if used); deploy checklist and backup notes | 15 §1, §5, §7 | `tpl:docs/15-uzemeltetes-es-deploy.md` | S || done: `docs/DEPLOY.md`; VAPID was already in `.env.example`, `CRON_SECRET` is not used |
| 7.12 | Help: no `tablazatok.md` (table usage and colour meanings) or `exportalas-nyomtatas.md`; `load-help.test.ts` cases for new articles | 14 §4–5 | `rp:docs/user-guide/` | S || done: both articles and a `load-help.test.ts` case |
| 7.13 | Dashboard elements `KpiTile`, `Panel` as shared components (with 3.1) | 08 §7 | `rp:apps/erp/src/components/` | S || done: `Panel` came with 3.1, `KpiTile` added and used on the inventory, logistics and HR dashboards |

Conforming already: husky hooks (`pre-commit`, `commit-msg`, `pre-push` with the arm64 re-exec), lint-staged, commitlint,
prettier / editorconfig / nvmrc identical to the template, unit tests with `mongodb-memory-server`, help loader with
permission filtering, tour, three-stage Dockerfile, Docker publish workflow.

**Not applicable:** chapter 16 (onboarding a new customer) and chapter 17 (porting another system onto the engine).

## Order between cards

T-3 → T-4 → T-5 → T-6 → T-7, as planned. T-6 depends on T-3 (tones, `SearchSelect`, row click) and T-5 (protected media).

## Result (T-7)

Every row above is `done` or `skipped` with its reason. Since 7.7 the tests need no
`MONGOMS_VERSION` / `TURBO_ENV_MODE`; `apps/crm/.env.local` still has to be moved aside for
`preflight` and `git push`.

Line for the tCrm row of the template's `CONSUMERS.md`, once the branch is merged:

| Project | Folder | Template version | Updated | Notes |
|---|---|---|---|---|
| tCrm | `~/programing/tCrm` | 1.9.0 | 2026-12-22 | Ported in T-1, T-3 to T-7 on `tcon/template-1.9.0` (until merged), baseline audited. Skipped: facade refactor of the older modules and `client`/`validation`/`columns` barrels, `eslint-plugin-boundaries`, `docker/portainer.stack.yml`, scheduled job (not needed), converting detail line tables to `DataTable`, header menu search (tCrm has none). |
