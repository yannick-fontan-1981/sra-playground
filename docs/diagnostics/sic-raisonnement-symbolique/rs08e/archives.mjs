// Explicit receipts only. An empty input to verify-sic-continuity would relaunch the games.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
const folder = process.argv[2];
assert.ok(folder);
const manifest = new URL('archives.json', import.meta.url);
const files = readdirSync(folder, { recursive: true })
  .filter((f) => f.endsWith('.jsonl'))
  .sort();
assert.equal(files.length, 27);
const entries = files.map((name) => ({
  name: name.replaceAll('\\', '/'),
  sha256: createHash('sha256')
    .update(readFileSync(join(folder, name)))
    .digest('hex'),
}));
if (!process.argv.includes('--record')) assert.deepEqual(entries, JSON.parse(readFileSync(manifest, 'utf8')));
const output = execFileSync(
  process.execPath,
  ['scripts/verify-sic-continuity.mjs', ...files.map((f) => resolve(folder, f))],
  { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
);
const rows = output.split(/\r?\n/).filter((l) => /^│\s*\d+\s*│/.test(l));
assert.equal(rows.length, 182);
assert.equal(new Set(rows.map((r) => r.split('│')[2])).size, 28);
if (process.argv.includes('--record'))
  writeFileSync(manifest, JSON.stringify(entries, null, 2) + '\n', { flag: 'wx' });
console.log('182 archived levels on 28 games');
