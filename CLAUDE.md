# Repository rules

Short, binding rules. Details: `docs/rules.md`, `docs/ARCHITECTURE.md`. The project follows the
tCrm engine template 1.9.0 (`docs/template-gap.md` says what was skipped).

## Read before working

1. `docs/AGENT_HANDOFF.md` — current state, known issues, deploy to-dos
2. `docs/ARCHITECTURE.md` — the module you touch
3. `docs/PROJECT_PLAN.md` — numbered decisions (`#NN`); do not reopen a decided one

Follow the closest finished module. If docs and working code differ, the code wins — say so.

## Architecture

- New domain module = `packages/<module>` with one facade (`<module>Api`) exported from
  `index.ts`; models are never exported; client components import only `@crm/<module>/client`.
  Precedent: `@crm/feladat`, `@crm/secrets`. Older modules still export from `@crm/db-core` (#1).
- A domain package does not import `@crm/media`, `@crm/mail`, `@crm/jelzes` or `@crm/feladat`:
  the app wires them with hooks, ports and resolvers (`apps/crm/src/lib/`).
- A failing notification, hook or event never fails the save.
- New package → `transpilePackages` in `next.config.ts` and `COPY …/package.json` in the Dockerfile.

## Security

- Every Server Action starts with `requirePermission` (or `requireAuth` + ownership check).
- Every page that loads data checks the permission itself; a layout is not enough.
- A `'use server'` file exports actions only, never helpers.
- Key: `<module>:<entity>:<action>`; new key → the module's `permissions.ts`.
- Secrets are reached only through the `@crm/secrets` facade.

## UI

- No native `<select>`: `SearchSelect` from `@crm/ui` (same props). An exception needs a
  `native-select-ok` comment with the reason; `scripts/verify-native-select.mjs` enforces it.
- Table colours: status column → `badgeTones` from a `*_TONES` map (danger = expired/failed,
  warning = due soon or needs attention, success = done, info = in progress, neutral =
  closed/draft); a problem row → `rowIssues`. Design tokens only.
- Every list is a `DataTable` inside a `'use client'` wrapper with a stable `tableId`. Never pass a
  function prop from a Server Component.
- `Button asChild` takes exactly one child and no `loading`.
- Confirmations use `useConfirm`, not `confirm()`.
- No root `app/loading.tsx`.
- The UI is Hungarian.

## Help ships with the feature

A new or changed user-facing page gets its article in `docs/user-guide/` in the same change, with
`permissions` equal to the page's key, and a case in `load-help.test.ts`.

## Quality

- `pnpm preflight` green before push (the pre-push hook and CI run the same).
- `pnpm test:integration` for facade invariants (`*.integration.test.ts`).
- Conventional commit (or `T-<n>: …`), header ≤ 100 characters. Do not commit or push unasked.
- A push to `main` publishes the production image.

## Environment

`apps/crm/.env.local` points at the **production database**. Do not run the app, seeds, scripts or
e2e tests with it, and move it aside for `pnpm build` / `preflight`. Tests use
mongodb-memory-server only.

## Keep the docs current

`ARCHITECTURE.md`, `PROJECT_PLAN.md`, `docs/user-guide/`, `AGENT_HANDOFF.md`, `DEPLOY.md`.
