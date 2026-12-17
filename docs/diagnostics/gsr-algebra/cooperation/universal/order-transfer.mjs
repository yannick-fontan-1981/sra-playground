import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { verifiedChoice } from '../../../../../src/sic/algebra/verified-choice.ts';
import { extra, prepare, survey, score } from './order-worlds.mjs';
const key = (t) => JSON.stringify([t.left, t.right].sort());
const arms = {
  local: ['surface', 'generic', 'blind'],
  controlled: ['surface', 'generic', 'blind', 'cases', 'methods', 'joint'],
  shuffled: ['surface', 'generic', 'blind', 'permuted'],
};
const extended = [
  'surface',
  'generic',
  'blind',
  'overlap',
  'competing',
  'activity',
  'contrast',
  'unequal',
  'size',
];
export const broad = {
  local: extended,
  controlled: [...extended, 'cases', 'methods', 'joint'],
  shuffled: [...extended, 'permuted'],
};
function chooser(decide, arms, seed = null) {
  let selected = Object.fromEntries(Object.keys(arms).map((k) => [k, 'surface']));
  let calibrationPairs = 0;
  const select = (plans, pairs) => {
    const observations = plans.map((options, i) => {
      const proposed = new Map(),
        outcomes = new Map();
      for (const [method, p] of Object.entries(options)) {
        const pair = pairs.get(key(p.option));
        assert.ok(pair);
        proposed.set(method, pair.receipt);
        outcomes.set(pair.receipt, pair.differs === Boolean(i));
      }
      return {
        proposals: proposed,
        receipts: outcomes,
        source: options.generic.option.source,
        question: String(i),
      };
    });
    calibrationPairs = pairs.size;
    selected = Object.fromEntries(
      Object.entries(arms).map(([k, list]) => {
        const decision = verifiedChoice(list, observations, 256);
        assert.equal(decision.status, 'examined');
        return [k, decision.method];
      }),
    );
  };
  const propose = (options, depth) => {
    if (seed) {
      const names = new Map(
        options
          .flatMap((t) => [t.left, t.right])
          .map((t) => [
            t,
            createHash('sha256')
              .update(seed + '/' + t)
              .digest('hex'),
          ]),
      );
      const ord = (t) => [names.get(t.left), names.get(t.right)].sort().join('/');
      options = options.slice().sort((a, b) => ord(a).localeCompare(ord(b)));
    }
    // The study policy calls only the method it retained. Other arms
    // are independent controls on exactly the same prefix.
    const deployed = depth && decide(options, true, seed !== null, selected.controlled);
    const decisions = decide(options, true, seed !== null);
    if (depth)
      for (const p of decisions) for (const [k, method] of Object.entries(selected)) p[k] = p[method];
    if (depth)
      decisions.forEach((p, i) => {
        assert.deepEqual(p.controlled, deployed[i]);
        p.controlled = deployed[i];
      });
    return decisions;
  };
  return {
    propose,
    select,
    summarise(record) {
      const summary = score(record, 'local', 'controlled');
      return { ...summary, family: 'outside', selected, calibrationPairs };
    },
  };
}
async function one(code, decide) {
  const first = chooser(decide, arms);
  const alternatives = Array.from({ length: 12 }, (_, i) => chooser(decide, broad, i));
  const all = [first, ...alternatives, ...Array.from({ length: 12 }, (_, i) => chooser(decide, arms, i))];
  const record = await survey(
    code,
    (o, d) => all.map((c) => c.propose(o, d)),
    false,
    (plans, pairs) => all.forEach((c, i) => c.select(plans[i], pairs)),
  );
  // Answers to the starting question are off limits for scoring. Every
  // variant receives exactly the same game receipts and calibration pairs.
  const data = all.map((c, i) =>
    c.summarise({
      ...record,
      rows: record.rows.filter((r) => r.depth > 0).map((r) => ({ ...r, plans: r.plans[i] })),
    }),
  );
  const sensitivity = data
    .slice(1)
    .map((x) => ['local', 'controlled', 'shuffled'].map((k) => x.counts[k]?.correct ?? 0));
  return {
    ...data[0],
    sensitivity: sensitivity.slice(0, 12),
    narrow: sensitivity.slice(12),
    strongSelected: data[1].selected,
    strongChanged: data[1].counts.controlled?.changed ?? 0,
  };
}
export async function transfer(codes = extra, progress) {
  const { decide, ...meta } = await prepare();
  const rows = [],
    totals = {};
  for (const code of codes) {
    const row = await one(code, decide);
    rows.push(row);
    for (const [arm, c] of Object.entries(row.counts)) {
      const r = (totals[arm] ??= { issued: 0, correct: 0, helped: 0, harmed: 0, changed: 0, cost: 0 });
      for (const k of Object.keys(r)) r[k] += c[k];
    }
    progress?.(row);
  }
  const sensitivity = rows[0].sensitivity.map((_, i) =>
    [0, 1, 2].map((j) => rows.reduce((n, r) => n + r.sensitivity[i][j], 0)),
  );
  const narrow = rows[0].narrow.map((_, i) =>
    [0, 1, 2].map((j) => rows.reduce((n, r) => n + r.narrow[i][j], 0)),
  );
  return { ...meta, rows, totals, sensitivity, narrow };
}
if (import.meta.main) {
  const d = await transfer(extra, (r) =>
    console.log(
      r.code,
      r.starts,
      r.skipped,
      r.variable,
      r.selected.controlled,
      r.counts.local?.correct,
      r.counts.controlled?.correct,
    ),
  );
  writeFileSync(process.argv[2], JSON.stringify(d, null, 2) + '\n');
  console.log(
    Object.entries(d.totals).map(([k, v]) => [k, v.issued, v.correct, v.changed, v.helped, v.harmed]),
  );
}
