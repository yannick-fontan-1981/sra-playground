// Refit from level 1. No trace enters a pilot. Selection, ablation and
// presentation changes are confined to the parent.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { run } from '../../../../../scripts/hid/transfer-run.mjs';
import { hash } from './an313-receipts.mjs';
import { index, panel, path, compare } from './an752-audit.mjs';

const experiments = ['native', 'withdraw', 'rename', 'reflect', 'unseen', 'probe'];
const [root, arm, shard = '0/1'] = process.argv.slice(2);
const repeat = process.argv.includes('--joint');
const target = repeat ? 'AN753-final' : 'AN753';
if (repeat) experiments.push('joint');
const [i, n] = shard.split('/').map(Number);
assert.ok(Number.isInteger(i) && i >= 0 && Number.isInteger(n) && i < n);
const reference = index('AN741'),
  manual = index('AN752');
const codes = compare(reference, manual).gained;
const tests = panel.filter((g) => codes.includes(g.code));
const source = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const receipt = (label, code) => join(root, label, code + '.json.gz');
const skills = (code) => [...new Set(manual.get(code).simulations.map((t) => t.rule.slice(8)))];
const contrast = {
  lines: 'immediate',
  capture: 'immediate',
  refuge: 'immediate',
  orbit: 'no-detours',
  map: 'no-detours',
  phase: 'uncalibrated',
  stencils: 'no-reuse',
};
const intervention = (arm, code) =>
  arm === 'withdraw'
    ? skills(code)
        .map((s) => '-' + s)
        .join(',')
    : arm === 'probe'
      ? contrast[skills(code)[0]]
      : 'all';
const selected = (label) =>
  label === 'probe'
    ? tests.filter((g) => skills(g.code).length === 1 && intervention('probe', g.code))
    : tests;
async function execute(label) {
  assert.ok(experiments.includes(label));
  mkdirSync(join(root, label), { recursive: true });
  for (const { code, levels, group, fold, budgets } of selected(label).filter((g, j) => j % n === i)) {
    const out = receipt(label, code);
    if (existsSync(out)) {
      assert.equal(JSON.parse(gunzipSync(readFileSync(out))).source, source);
      continue;
    }
    process.env.GSA_COMPOSE = intervention(label, code);
    process.env.REVISION_CONTROL = 'off';
    const r = await run(
      { code, levels, group },
      fold,
      budgets,
      ['probe', 'withdraw'].includes(label) ? 'native' : label,
    );
    assert.equal(r.summary.mode, 'gsa-only');
    assert.equal(r.summary.authority, 0);
    for (const [j, l] of r.summary.levelStats.entries()) assert.ok(l.actions <= budgets[j]);
    const g = {
      source,
      code,
      levels,
      variant: label,
      control: process.env.GSA_COMPOSE,
      disabled: label === 'withdraw' ? skills(code) : [],
      seed: r.seed,
      opening: r.opening,
      state: r.state,
      won: r.summary.levels,
      steps: r.steps.length,
      hash: hash(r.steps),
      native: r.summary.levelStats.map((t) => t.actions),
      methods: r.methods,
      controls: r.steps,
    };
    writeFileSync(out + '.part', gzipSync(JSON.stringify(g)));
    renameSync(out + '.part', out);
    console.log(label, code, g.won, g.steps);
  }
}
if (arm === 'report') {
  const totals = {},
    audits = [];
  for (const label of experiments) {
    const records = selected(label).map(({ code }) => {
      const g = JSON.parse(gunzipSync(readFileSync(receipt(label, code)))),
        original = manual.get(code);
      assert.equal(g.source, source);
      assert.equal(g.code, code);
      assert.equal(g.variant, label);
      assert.equal(g.control, intervention(label, code));
      assert.equal(g.hash, hash(g.controls));
      assert.equal(g.state === 'WIN', g.won === g.levels);
      if (!['unseen', 'joint'].includes(label)) assert.equal(g.opening, original.opening);
      if (label === 'native') assert.equal(g.hash, original.hash);
      if (label === 'withdraw') {
        assert.deepEqual(g.disabled, skills(code));
        assert.ok(g.disabled.every((s) => !g.methods['compose-' + s]));
      }
      return g;
    });
    const count = (f) => records.reduce((s, g) => s + Number(f(g)), 0);
    totals[label] = {
      n: records.length,
      games: count((g) => g.state === 'WIN'),
      levels: count((g) => g.won),
      steps: count((g) => g.steps),
      changedOpenings: count((g) => g.opening !== manual.get(g.code).opening),
      identical: count((g) => g.hash === manual.get(g.code).hash),
      historical: count((g) => g.hash === reference.get(g.code).hash),
    };
    audits.push(...records);
  }
  writeFileSync(path(target + '.json.gz'), gzipSync(JSON.stringify(audits), { level: 9 }));
  const comparison = tests.map(({ code }) => ({
    code,
    skills: skills(code),
    restriction: intervention('probe', code),
    ...Object.fromEntries(audits.filter((g) => g.code === code).map((g) => [g.variant, g.won])),
  }));
  writeFileSync(path(target + '.json'), JSON.stringify({ source, totals, comparison }, null, 2) + '\n');
  console.log(totals);
} else if (arm === 'all') {
  for (const label of experiments) await execute(label);
} else await execute(arm);
