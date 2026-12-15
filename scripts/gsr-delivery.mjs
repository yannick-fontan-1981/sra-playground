// Delivery is a read-only lookup unless --prepare is explicitly given.
// No argument to this tool may start a solver, a game or a browser.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  developmentDirectory,
  developmentReceipt,
  openReceipt,
  readDevelopment,
  saveDevelopment,
  registry,
  signature,
  deliveryReferences,
} from './sic-active-receipts.mjs';
import { protectedGames } from './gsr-development.mjs';
import { materialize } from './sic-replay-reuse.mjs';

const { values } = parseArgs({
  options: {
    prepare: { type: 'boolean' },
    from: { type: 'string', multiple: true },
    catalogue: { type: 'boolean' },
  },
});
const reference = JSON.parse(readFileSync(registry + '/index.json', 'utf8')).games;
const codes = Object.keys(reference);
const check = new Set(protectedGames);
const incoming = new Map();
for (const directory of values.from ?? []) {
  for (const file of readdirSync(directory, { recursive: true })) {
    const match = /(?:^|[\\/.])([A-Z0-9]{4})(?:\.gsr)?\.json\.gz$/.exec(file);
    if (!match || !Object.hasOwn(reference, match[1])) continue;
    const code = match[1];
    const result = readDevelopment(code, signature(code), join(directory, file));
    if (!result) continue;
    const previous = incoming.get(code);
    if (previous)
      assert.equal(result.run.trace, previous.run.trace, code + ' contradictory development outcomes');
    incoming.set(code, result);
  }
}
const available = new Map(),
  toPublish = new Map(),
  missing = [],
  catalogue = [];
for (const code of codes) {
  const input = signature(code);
  const tracked = openReceipt(code, input, registry, { local: false });
  const recent = incoming.get(code) ?? developmentReceipt(code, input, true);
  if (tracked && recent && tracked.run.target === recent.run.target) {
    assert.equal(tracked.run.trace, recent.run.trace, code + ' changed for identical inputs');
  }
  const useRecent = recent && (!tracked || (tracked.completeTarget === false && recent.completeTarget));
  const saved = useRecent ? recent : tracked;
  if (useRecent) toPublish.set(code, saved);
  if (saved) available.set(code, saved);
  if (check.has(code) && !saved) missing.push(code);
  if (reference[code].origin.id && (!saved || saved.completeTarget === false)) catalogue.push(code);
}
const folder = mkdtempSync(join(tmpdir(), 'gsr-evidence-'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const sha = git('rev-parse', 'HEAD');
try {
  for (const profile of ['strict', 'continuity']) {
    const status = await materialize(profile, folder, sha, '1', '1', (c) => available.get(c));
    for (const c of status.missing) if (!missing.includes(c)) missing.push(c);
    console.log(profile, status.summary.length, 'verified,', status.missing.length, 'missing');
  }
} finally {
  assert.equal(dirname(resolve(folder)), resolve(tmpdir()));
  rmSync(folder, { recursive: true });
}
if (values.prepare)
  for (const [code, packet] of toPublish) {
    const file = join(developmentDirectory, code + '.json.gz');
    saveDevelopment(packet, file);
    assert.equal(readDevelopment(code, signature(code), file).run.trace, packet.run.trace);
    console.log('Prepared', file);
  }
const toCommit = [...toPublish.keys()];
const required = values.catalogue ? [...new Set([...missing, ...catalogue])] : missing;
console.log(
  'GSR',
  JSON.stringify({
    sha,
    started: 0,
    protected: protectedGames.length,
    missing,
    available: available.size,
    catalogue: codes.filter((c) => reference[c].origin.id).length - catalogue.length,
    prsmNative: !!available.get('PRSM'),
    pendingExport: values.prepare ? [] : toCommit,
    prepared: values.prepare ? toCommit : [],
    ...(values.catalogue ? { missingCatalogue: catalogue } : {}),
  }),
);
for (const source of new Set(required.map(deliveryReferences))) {
  console.log(
    'Missing only',
    required.filter((c) => deliveryReferences(c) === source).join(','),
    'with SIC_REPLAY_REFERENCES=' + source,
  );
}
if (toCommit.length && !values.prepare)
  console.log('Export with --prepare and include the measured files in the delivery.');
if (required.length || (!values.prepare && toCommit.some((c) => check.has(c) || values.catalogue)))
  process.exitCode = 1;
