#!/usr/bin/env node
/**
 * Guards the "always searchable" rule: app and package sources must use `SearchSelect`
 * (from `@crm/ui`) instead of a raw `<select>`. A raw one is only allowed when the opening tag
 * (or one of the 2 lines above it) carries a `native-select-ok` comment explaining why.
 * Run via `pnpm preflight` and CI.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const roots = [
  path.join(repo, 'apps/crm/src'),
  ...readdirSync(path.join(repo, 'packages'))
    .map((name) => path.join(repo, 'packages', name, 'src'))
    .filter((dir) => existsSync(dir)),
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (full.endsWith('.tsx')) yield full;
  }
}

const offenders = [];
for (const file of roots.flatMap((root) => [...walk(root)])) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    // Comment lines may mention the tag; only markup counts.
    if (!/<select([\s>]|$)/.test(line) || /^\s*(\*|\/\/|\/\*)/.test(line)) return;
    const near = lines.slice(Math.max(0, i - 2), i + 3).join('\n');
    if (!near.includes('native-select-ok')) {
      offenders.push(`${path.relative(repo, file)}:${i + 1}`);
    }
  });
}

if (offenders.length > 0) {
  console.error(
    'verify-native-select: raw <select> found. Use <SearchSelect> from @crm/ui, or add a `native-select-ok` comment with the reason:\n  ' +
      offenders.join('\n  ')
  );
  process.exit(1);
}
console.log('verify-native-select: ok');
