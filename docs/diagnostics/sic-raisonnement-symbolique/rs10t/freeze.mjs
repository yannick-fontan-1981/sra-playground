// Freeze the active verdicts and same-trajectory physical witnesses from RS-10T.
// node .../freeze.mjs .sic-iv08/10T <json-array-of-continuity-files>
// Files are read-only inputs. No backend, solver or level is started.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import {
  budgetList,
  inputSnapshot,
  reconcile,
  registry,
  sha256,
  validateActive,
} from '../../../../scripts/sic-active-receipts.mjs';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import options from './mesure.json' with { type: 'json' };

const [root, paths] = process.argv.slice(2);
const read = (f) => readFileSync(f, 'utf8').trim(),
  json = (f) => JSON.parse(read(f));
const lines = (f) => read(f).split(/\r?\n/).map(JSON.parse);
const file = (...segments) => join(root, 'catalogue', ...segments);
const run = json(file('run.json')),
  artifacts = json(file('artifacts.json')).artifacts;
assert.equal(run.repository.full_name, 'yannick-fontan-1981/sra-playground');
assert.equal(run.head_repository.full_name, run.repository.full_name);
assert.equal(run.path, '.github/workflows/sic-rs05k.yml');
assert.equal(run.conclusion, 'success');
assert.equal(run.id, options.runId);
assert.equal(run.head_sha, options.target);
const lots = read(new URL('lots.csv', import.meta.url))
  .split(/\r?\n/)
  .slice(1);
assert.equal(lots.length, 27);
const witnesses = new Map();
for (const path of json(paths)) {
  const manifest = path.replace(/\.jsonl$/, '.manifest.json');
  const digest = sha256(readFileSync(path));
  let source;
  if (existsSync(manifest)) {
    const m = json(manifest);
    assert.equal(m.schema, 'sic.continuity-ci.v1');
    assert.equal(m.sha256, digest);
    assert.equal(m.file, basename(path));
    source = { sha: m.sha, id: +m.runId, file: m.file, sha256: digest };
  } else {
    assert.match(path, /^docs\/diagnostics\//);
    source = { file: path, sha256: digest };
  }
  for (const row of lines(path)) {
    assert.ok(!witnesses.has(row.code));
    checkRun(row);
    witnesses.set(row.code, { row, source });
  }
}
assert.equal(witnesses.size, 31);
const snapshots = new Map(),
  current = inputSnapshot(),
  games = {};
let matched = 0;
mkdirSync(registry, { recursive: true });
function bind(f, r, origin) {
  const { code } = r;
  assert.ok(!games[code]);
  validateActive(r, code, {
    allowDefeat: true,
    ...(origin.id ? { budgets: budgetList(code, r.target) } : {}),
  });
  if (!snapshots.has(origin.sha)) snapshots.set(origin.sha, inputSnapshot(origin.sha));
  const input = snapshots.get(origin.sha)(code);
  assert.equal(input, current(code), code + ' changed since measurement');
  const packet = JSON.parse(gunzipSync(readFileSync(f + '.' + code + '.rs.gz')));
  assert.equal(packet.code, code);
  assert.deepEqual(packet.errors, []);
  assert.equal(packet.records.length, r.actions);
  const bundle = { origin, input, run: r };
  if (code === 'PRSM') {
    bundle.frames = JSON.parse(gunzipSync(readFileSync(f + '.' + code + '.frames.gz')));
    bundle.records = packet.records.map(({ before, after, ...r }) => r);
  }
  if (witnesses.has(code)) {
    const { row, source } = witnesses.get(code);
    bundle.physical = row;
    bundle.physicalOrigin = source;
    bundle.records = packet.records.map(({ before, after, ...r }) => r);
    const checked = reconcile(
      r,
      bundle.records,
      row,
      row.levels.length,
      row.cap ?? Math.max(...row.levels.map((l) => l.actions)),
    );
    checkRun(checked);
    matched += checked.evidence.matched;
    witnesses.delete(code);
  }
  const bytes = gzipSync(JSON.stringify(bundle), { level: 9 });
  games[code] = {
    origin,
    input,
    sha256: sha256(bytes),
    levels: r.levels,
    actions: r.actions,
    matched: bundle.physical?.issued ?? 0,
  };
  writeFileSync(join(registry, code + '.json.gz'), bytes);
}
for (const lot of lots) {
  const [label, count, sha, , , seconds, status] = lot.split(',');
  assert.equal(status, 'success');
  const name = 'rs05b-' + label;
  const artifact = artifacts.find((x) => x.name === name);
  assert.equal(artifact.workflow_run.id, run.id);
  assert.equal(artifact.workflow_run.head_sha, run.head_sha);
  const dir = file(name),
    zip = join(root, 'zips', name + '.zip'),
    archive = sha256(readFileSync(zip));
  assert.equal('sha256:' + archive, artifact.digest);
  const tar = (...args) =>
    execFileSync(process.platform === 'win32' ? 'tar' : 'unzip', args, { maxBuffer: 128 * 1024 * 1024 });
  const members = tar(process.platform === 'win32' ? '-tf' : '-Z1', zip)
    .toString()
    .trim()
    .split(/\r?\n/);
  assert.ok(
    members.every((f) =>
      /^(source\.sha|strict\.jsonl(?:\.levels|\.[A-Z0-9]{4}\.(rs|frames|contexts)\.gz)?)$/.test(f),
    ),
  );
  const bytes = tar(process.platform === 'win32' ? '-xOf' : '-p', zip);
  assert.equal(sha256(bytes), sha256(Buffer.concat(members.map((m) => readFileSync(join(dir, m))))));
  const f = join(dir, 'strict.jsonl');
  assert.equal(read(join(dir, 'source.sha')), options.target);
  assert.equal(sha256(readFileSync(f)), sha);
  const rows = lines(f);
  assert.equal(rows.length, +count);
  for (const row of rows) {
    assert.ok(members.includes('strict.jsonl.' + row.code + '.rs.gz'));
    bind(f, row, { sha: run.head_sha, id: run.id, name, artifact: artifact.id, archive, sha256: sha });
  }
}
assert.equal(Object.keys(games).length, 111);
for (const name of options.extraFiles) {
  const f = join(root, name + '.jsonl');
  for (const row of lines(f)) {
    if (row.status === 'harness_error' && !row.levelStats && !row.actions) continue;
    bind(f, row, { sha: read(f + '.sha'), name: name + '.jsonl', sha256: sha256(readFileSync(f)) });
  }
}
assert.equal(witnesses.size, 0);
assert.equal(Object.keys(games).length, 115);
assert.equal(matched, 9225);
writeFileSync(
  join(registry, 'index.json'),
  JSON.stringify({ schema: 'sic.active-receipts.v1', games }, null, 2) + '\n',
);
console.log({ catalogue: 111, extras: 4, matched });
