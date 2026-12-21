import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { rebuild, Atlas, identity } from '../../../../../src/gsa/law-atlas.mjs';
import { Forecaster } from '../../../../../src/gsa/law-forecast.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import assert from 'node:assert/strict';
const journal = unpack('AN357'),
  dev = read('AN397.json').partitions.development;
const [raw, test] = process.argv.includes('--an435')
  ? ['AN435', 'AN443']
  : process.argv.includes('--an433')
    ? ['AN433', 'AN442']
    : ['AN397', 'AN430'];
const audit = unpack(test).archive.filter((g) => !dev.includes(g.fold));
const data = unpack(raw + '-observations').filter((g) => !dev.includes(g.fold));
const base = rebuild(journal, null);
const cached = data.map((g) => {
  const pilot = new Forecaster(new Atlas(base.rules), journal.programs, base.prefixes);
  const seen = new Set(),
    ticks = [];
  const novel = new Map(audit.find((e) => e.code === g.code).rows.map((r) => [r.ref, r]));
  for (const events of Map.groupBy(g.rows, (r) => r.i).values()) {
    const requests = events.map(({ actual, ...x }) => ({ actual, x, p: pilot.before(x) }));
    const tick = [];
    for (const { actual, x, p } of requests) {
      if (!seen.has(x.ref)) {
        tick.push({ x, actual, own: !!p.own, B: p.answers.B, context: p.context, novel: novel.get(x.ref) });
        seen.add(x.ref);
      }
      pilot.after(x, p, actual);
    }
    ticks.push(tick);
  }
  return { ticks, fold: g.fold };
});
function evaluate(exclude, width = 1) {
  const { rules, prefixes } = rebuild(journal, exclude, new Set(), width);
  const atlas = new Atlas(rules);
  let checks = 0,
    hits = 0,
    mobile = 0,
    offered = 0,
    possible = 0,
    alternatives = 0,
    changed = 0;
  const delta = {};
  for (const { ticks, fold } of cached) {
    const memory = new Map();
    for (const tick of ticks) {
      const pending = [];
      for (const { x, actual, own, B, context, novel } of tick) {
        const blocked = memory.get(context) ?? new Set();
        const p = prefixes.has(x.prefix) ? {} : atlas.recall(x, { blocked });
        checks += p.checks ?? 0;
        if (novel) {
          const v = own ? B : (p.v ?? B);
          hits += Number(equal(v, actual));
          mobile += Number(equal(v, actual) && moves(actual));
          if (!own && p.rule) {
            offered++;
            alternatives += p.candidates.length;
            possible += Number(p.candidates.some((c) => equal(c.v, actual)));
          }
          if (!equal(v, novel.D)) changed++;
          delta[fold] = (delta[fold] ?? 0) + Number(equal(novel.D, actual)) - Number(equal(v, actual));
        }
        if (p.rule && !equal(p.v, actual)) pending.push([context, identity(p.rule.meaning)]);
      }
      for (const [k, id] of pending) {
        if (!memory.has(k)) memory.set(k, new Set());
        memory.get(k).add(id);
      }
    }
  }
  return {
    exclude,
    width,
    rules: rules.length,
    offered,
    alternatives,
    possible,
    hits,
    mobile,
    changed,
    checks,
    delta,
  };
}
const direct = evaluate(null),
  wide = evaluate(null, 2);
assert.equal(direct.changed, 0);
const minus = dev.map((f) => evaluate(f));
publish(test === 'AN430' ? 'AN419.json' : test + '-sources.json', { direct, wide, minus });
console.log(
  direct.hits,
  wide.hits,
  direct.possible,
  wide.possible,
  minus.length,
  Math.min(...minus.map((r) => r.hits)),
  Math.max(...minus.map((r) => r.hits)),
);
