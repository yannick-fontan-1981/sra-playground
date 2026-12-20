// A timing interruption is observable. Audit command conservation separately from elapsed time.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { compare, load, measure } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
const [root, dir, out] = process.argv.slice(2),
  proofs = [];
function capture(code, label, arm, original) {
  const base = join(dir, 'horizon-' + label + '-' + arm);
  const read = (file) => readFileSync(join(base, file), 'utf8');
  const lines = (file) => read(file).trim().split('\n').filter(Boolean).map(JSON.parse);
  assert.deepEqual(JSON.parse(read('info')), [original.meta.source, label, arm]);
  const r = JSON.parse(read('run')),
    events = lines('run.' + code + '.meter.events'),
    rows = lines('run.' + code + '.meter');
  assert.equal(r.code, code);
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.relations.mode, 'active');
  const effects = events.filter((e) => e[0] === 'effect'),
    starts = events.filter((e) => e[0] === 'level');
  assert.equal(effects.length, r.actions);
  assert.equal(r.actions, r.authority);
  assert.equal(r.levelStats.length, original.r.levelStats.length);
  for (const [i, l] of r.levelStats.entries()) {
    const b = original.meta.budgets[i];
    assert.deepEqual(
      l.budget,
      i === r.levelStats.length - 1 ? { ...b, activeTimeMs: b.activeTimeMs * 4 } : b,
    );
  }
  return { r, events, effects, starts, rows };
}
const files = readdirSync(root, { recursive: true });
for (const g of catalog) {
  const paths = files.filter((f) => f.endsWith(g.code + '.plain.json'));
  if (paths.length !== 1) continue;
  const p = paths[0];
  const plain = load(join(root, p.slice(0, -5)), g, 'plain');
  if (plain.r.reason !== 'level_wall_time_budget') continue;
  const meter = load(
    join(root, p.replace('i1-plain', 'i1-meter').replace('.plain.json', '.meter')),
    g,
    'meter',
  );
  assert.equal(meter.r.reason, plain.r.reason);
  assert.equal(meter.r.levels, plain.r.levels);
  const original = measure(meter);
  assert(!original.missing.length && original.interrupted.length === 1);
  const labels = [
    ...new Set(
      [meter, plain.r.actions > meter.r.actions ? plain : meter].map((a) =>
        [g.code, a.r.levels + 1, a.r.levelStats.at(-1).actions].join('-'),
      ),
    ),
  ];
  for (const label of labels) {
    const a = capture(g.code, label, 'plain', plain),
      b = capture(g.code, label, 'meter', meter);
    assert.equal(b.r.levelStats.at(-1).actions, +label.split('-').at(-1));
    assert(compare(a, b).identical, label);
    const audit = measure(b);
    assert(!audit.missing.length && !audit.interrupted.length && audit.tail && audit.impact);
    for (const arm of [plain, meter]) {
      const n = Math.min(arm.r.actions, b.r.actions);
      assert.deepEqual(arm.starts, b.starts);
      assert.deepEqual(arm.effects.slice(0, n), b.effects.slice(0, n));
    }
    const n = Math.min(b.rows.length, meter.rows.length);
    assert.deepEqual(b.rows.slice(0, n), meter.rows.slice(0, n));
    // Exclude variable query latency, preserve order, group, reference and replies.
    const prefix = (events) => {
      let seen = 0;
      const result = [];
      for (const e of events) {
        if (e[0] !== 'loaded') result.push(e[0] === 'answer' ? [e[0], e[1], ...e.slice(3)] : e);
        if (e[0] === 'effect' && ++seen === n) break;
      }
      assert.equal(seen, n);
      return result;
    };
    assert.deepEqual(prefix(meter.events), prefix(b.events));
    proofs.push({
      code: g.code,
      label,
      strictPlain: plain.r.actions,
      strictMeter: meter.r.actions,
      verified: b.r.actions,
      linked: audit.levels.reduce((s, l) => s + l.linked, 0),
      interrupted: original.interrupted,
      trace: b.r.trace,
      impact: audit.impact,
      plain: a,
      meter: b,
    });
  }
}
writeFileSync(out + '.json.gz', gzipSync(JSON.stringify(proofs)));
const summary = proofs.map(({ plain, meter, ...s }) => s);
writeFileSync(out + '.json', JSON.stringify(summary, null, 2) + '\n');
console.log(summary.map((x) => [x.label, x.verified, x.linked]));
