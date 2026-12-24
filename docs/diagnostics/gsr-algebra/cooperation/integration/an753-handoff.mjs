// Does observing the acting pilot's transitions change a subsequent skill?
// Only the parent reads the panel and archived trajectories. Use a new root.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { hash } from './an313-receipts.mjs';
import { archive, index, panel, path } from './an752-audit.mjs';
const [mode, root] = process.argv.slice(2);
assert.ok(!mode || (['--collect', '--run'].includes(mode) && root));
const name = 'AN753-SYNC-HID13';
const output = path(name + '-feedback.json');
const joint = index(name),
  base = index('AN753-control'),
  solo = index('AN753-repeat');
const witness = new Map(archive(name).witnesses.map((t) => [t.code, t]));
const cohort = panel.filter((g) => joint.get(g.code).simulations?.length).map((g) => g.code);
const hook = new URL('./an753-feedback-hook.mjs', import.meta.url);
const hookHash = hash(readFileSync(hook, 'utf8').replaceAll('\r\n', '\n'));
const saved = mode === '--collect' ? null : JSON.parse(readFileSync(output));
const records = [];
let source = mode ? undefined : saved.source;
function test(tag, codes) {
  const off = tag === 'no-revision';
  const arm = off ? 'cut' : tag;
  let dir;
  if (mode) {
    dir = join(root, 'mix13-handoff-' + tag);
    const log = dir + '.log';
    if (mode === '--run') {
      assert(!existsSync(dir), 'Use an empty directory for fresh pilot runs');
      mkdirSync(root, { recursive: true });
      const env = { ...process.env, GSA_COMPOSE: 'all' };
      delete env.REVISION_CONTROL;
      if (off) env.REVISION_CONTROL = 'off';
      const result = spawnSync(
        process.execPath,
        ['--import', hook.href + '?arm=' + arm, path('an741.mjs'), dir, codes.join(','), '0/1'],
        { env, encoding: 'utf8' },
      );
      assert.equal(result.status, 0, result.stderr);
      writeFileSync(log, result.stderr);
    }
    const calls = readFileSync(log, 'utf8')
      .split(/\r?\n/)
      .filter((s) => s === 'feedback-guard=' + arm);
    assert.equal(calls.length, codes.length, tag);
  }
  for (const code of codes) {
    const j = joint.get(code),
      a = base.get(code),
      w = witness.get(code).joint;
    let record;
    if (mode) {
      const raw = JSON.parse(gunzipSync(readFileSync(join(dir, code + '.json.gz'))));
      const r = raw.receipt;
      source ??= raw.source;
      assert.equal(raw.source, source);
      assert.equal(raw.sha256, hash(r));
      assert.deepEqual(raw.configuration, { compose: 'all', revision: off ? 'off' : 'full' });
      assert.equal(r.code, code);
      assert.equal(r.opening, j.opening);
      assert.equal(r.seed, w.seed);
      assert.equal(r.levels, j.levels);
      const g = panel.find((t) => t.code === code);
      assert.deepEqual(r.budgets, g.budgets);
      assert.equal(r.fold, g.fold);
      assert.equal(r.group, g.group);
      assert.equal(r.summary.authority, 0);
      assert.equal(r.summary.mode, 'gsa-only');
      assert.equal(r.summary.actions, r.steps.length);
      record = {
        tag,
        code,
        won: r.summary.levels,
        state: r.state,
        actions: r.steps.length,
        trajectory: hash(r.steps),
        simulations: hash(r.simulations ?? []),
        revisions: hash(r.revisions),
      };
    } else record = saved.records[records.length];
    assert.equal(record.tag, tag);
    assert.equal(record.code, code);
    // Here each measured ablation exactly recovers one of the archived trajectories.
    // If that changes, stop: a new path would require its own independent replay.
    const changed = record.trajectory !== j.hash;
    const expected = changed ? a : j;
    assert.equal(record.trajectory, expected.hash);
    assert.equal(record.won, expected.won);
    assert.equal(record.actions, expected.steps);
    assert.equal(record.state, expected.state);
    assert.equal(record.simulations, hash(expected.simulations ?? []));
    assert.equal(record.revisions, changed || off ? hash([]) : w.revision);
    records.push(record);
  }
}
test('cut', cohort);
const affected = records.filter((r) => r.trajectory !== joint.get(r.code).hash).map((r) => r.code);
assert.ok(affected.length);
for (const tag of ['sham', 'win', 'transitions', 'no-revision']) test(tag, affected);
const changes = affected.map((code) => {
  const a = base.get(code),
    j = joint.get(code);
  assert.equal(j.hash, solo.get(code).hash);
  for (const r of records.filter((t) => t.code === code))
    assert.equal(r.trajectory, r.tag === 'sham' ? j.hash : a.hash);
  let prefix = 0;
  while (prefix < Math.min(a.steps, j.steps) && hash(a.controls[prefix]) === hash(j.controls[prefix]))
    prefix++;
  const evidence = JSON.parse(readFileSync(path('AN753-crossings.json'))).reports.find(
    (t) => t.code === code,
  );
  const contacts =
    evidence?.source.map((t) => {
      assert(t.step <= prefix);
      assert.equal(j.controls[t.step - 1].after, t.after);
      return t.step;
    }) ?? [];
  return { code, prefix, contacts, withFeedback: j.won, without: a.won, proposals: j.simulations.length };
});
const report = { source, hookHash, cohort, changes, records };
if (saved) {
  assert.deepEqual({ ...report, source: saved.source }, saved);
  if (mode) console.log('Repeated with', source);
} else writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log(cohort.length, 'active games,', records.length, 'interventions', changes);
