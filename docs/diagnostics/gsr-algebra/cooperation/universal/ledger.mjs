// Node 24. The historical label, static path and experimental results are independent.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { measure } from '../../mesurer-imports.mjs';
import { control } from './controls.probe.mjs';
import rules from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const digest = (text) => createHash('sha256').update(text).digest('hex');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const axes = ['correctness', 'autonomy', 'influence', 'transfer', 'robustness'];
const states = ['positive', 'negative', 'inconclusive', 'untested'];
const table = (raw, pattern) =>
  raw
    .split(/\r?\n/)
    .filter((l) => pattern.test(l))
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((s) => s.trim()),
    );
export function inventory(raw = read('../INVENTAIRE.md'), plan = read('../MOTEUR-UNIVERSEL.md')) {
  const families = Object.fromEntries(
    [...raw.matchAll(/^### ([A-Z]{1,2}) · (.+)$/gm)].map(([, k, label]) => [k, label.trim()]),
  );
  const rows = table(raw, /^\| [A-Z]{1,2}\d\d \|/).map(([id, question, base, trial]) => {
    const family = id.slice(0, -2);
    assert.ok(families[family] && question && trial && base, id);
    const link = base.match(/^\[(.*?)\]\((?:\.\.\/){4}([^)]+)\)$/);
    if (link) assert.ok(existsSync(link[2]), link[2]);
    return { id, family, question, historical: link?.[1] ?? base, anchor: link?.[2], trial };
  });
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  const covered = new Set();
  for (const [lot, groups, count] of table(plan, /^\| U\d+ ·/)) {
    const code = lot.split(' ')[0];
    if (code === 'U9') continue;
    let n = 0;
    for (const key of groups.split(' ')) {
      assert.ok(families[key] && !covered.has(key), key);
      covered.add(key);
      const group = rows.filter((r) => r.family === key);
      group.forEach((r, i) => {
        assert.equal(r.id, key + String(i + 1).padStart(2, '0'));
        r.lot = code;
      });
      n += group.length;
    }
    assert.equal(n, Number(count), code);
  }
  assert.equal(covered.size, Object.keys(families).length);
  assert.ok(rows.length >= 267 && rows.every((r) => r.lot));
  return { families, rows };
}

export async function ledger() {
  const { families, rows } = inventory();
  const reference = git('rev-parse', 'HEAD');
  const { reached, ...imports } = measure(reference, true);
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const row of rows) {
    row.staticAtHead = !row.anchor
      ? 'unknown'
      : !row.anchor.startsWith('src/')
        ? 'external'
        : reached.includes(row.anchor)
          ? 'reachable'
          : 'no-path';
    row.observations = [];
  }
  const exercised = new Set();
  // Run all current probes afresh. Never promote historical summaries on import.
  const probes = [];
  const directory = fileURLToPath(new URL('.', import.meta.url));
  for (const file of readdirSync(directory)
    .filter((f) => f.endsWith('.probe.mjs'))
    .sort()) {
    const mod = await import('./' + file);
    const probe = (ids, name, check, axis = 'correctness', scope = 'isolated', verdict) => {
      assert.ok(axes.includes(axis) && typeof check === 'function' && name);
      assert.ok(['isolated', 'control', 'simulation', 'native'].includes(scope));
      assert.ok(!exercised.has(name), name);
      exercised.add(name);
      const ref = probes.length;
      let observation;
      try {
        const result = check();
        assert.ok(!(result instanceof Promise), 'Use synchronous probes');
        const state = verdict ? verdict(result) : 'positive';
        assert.ok(states.slice(0, 3).includes(state), state);
        observation = { state, result };
      } catch (e) {
        observation = { state: 'negative', error: String(e).slice(0, 350) };
      }
      probes.push({ file, name, scope, axis, ...observation });
      for (const id of ids.split(' ')) {
        assert.ok(byId.has(id), id);
        byId.get(id).observations.push(ref);
      }
    };
    await mod.run(probe);
  }
  for (const row of rows) {
    row.axes = Object.fromEntries(
      axes.map((axis) => {
        const evidence = row.observations.map((i) => probes[i]).filter((p) => p.axis === axis);
        const seen = new Set(evidence.map((p) => p.state));
        return [axis, seen.size > 1 ? 'inconclusive' : (evidence[0]?.state ?? 'untested')];
      }),
    );
  }
  const counts = (group) =>
    Object.fromEntries(
      axes.map((a) => [
        a,
        Object.fromEntries(states.map((s) => [s, group.filter((r) => r.axes[a] === s).length])),
      ]),
    );
  const summary = Object.fromEntries(
    Object.keys(families).map((f) => [f, counts(rows.filter((r) => r.family === f))]),
  );
  const coherence = rules.map(({ id, si, essai, attente, alternatives = [] }) => ({
    id: 'coherence/' + id,
    premises: si,
    probe: essai,
    predictions: [attente, ...alternatives],
    localTest: control({ id, si, essai, attente, alternatives }),
    nativeDecision: null,
    nativeReturn: null,
  }));
  assert.equal(new Set(coherence.map((c) => c.id)).size, 28);
  assert.equal(coherence.length, 28);
  const changes = git('status', '--short', '--', 'src', 'tests', 'docs/diagnostics/gsr-algebra');
  const modified = changes ? changes.split('\n') : [];
  return {
    reference,
    modified,
    inventoryHash: digest(read('../INVENTAIRE.md')),
    imports,
    totals: counts(rows),
    families,
    summary,
    probes,
    coherence,
    rows,
  };
}
if (import.meta.main) {
  const result = await ledger();
  const out = process.argv[2];
  if (out) writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
  const failures = result.probes.filter((p) => p.error);
  console.log(
    JSON.stringify({
      reference: result.reference.slice(0, 9),
      dirty: result.modified.length,
      questions: result.rows.length,
      families: Object.keys(result.families).length,
      coherence: result.coherence.length,
      probes: result.probes.length,
      failures: failures.length,
      axes: result.totals,
    }),
  );
  for (const f of failures) console.error(f.name, f.error);
  if (failures.length) process.exitCode = 1;
}
