import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { store, unpack } from './an352-io.mjs';
import { rebuild, Atlas, identity } from '../../../../../src/gsa/law-atlas.mjs';
import { Forecaster } from '../../../../../src/gsa/law-forecast.mjs';
import { reference } from '../../../../../src/gsa/vector-laws.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const repeat = process.argv.includes('--an458'),
  fresh = repeat || process.argv.includes('--an457');
const second = fresh || process.argv.includes('--an446'),
  first = process.argv.includes('--an445');
const replicate = second || first || process.argv.includes('--an435');
const next = replicate || process.argv.includes('--an433');
const confirm = next || process.argv.includes('--confirm');
const journal = unpack('AN357');
const history = unpack('AN352-history'),
  original = unpack('AN352-fresh');
const prior = new Set(history.flatMap((g) => g.rows.map((x) => x.prefix)));
if (confirm) for (const g of original) for (const x of g.rows) prior.add(x.prefix);
const previous = confirm ? unpack('AN397-observations') : original;
if (next) for (const g of previous) for (const x of g.rows) prior.add(x.prefix);
const primary = next ? unpack('AN433-observations') : previous;
if (replicate) for (const g of primary) for (const x of g.rows) prior.add(x.prefix);
let target = replicate ? unpack('AN435-observations') : primary;
for (const id of fresh
  ? ['AN445', 'AN446', 'AN457', ...(repeat ? ['AN458'] : [])]
  : second
    ? ['AN445', 'AN446']
    : first
      ? ['AN445']
      : []) {
  for (const g of target) for (const x of g.rows) prior.add(x.prefix);
  target = unpack(id + '-observations');
}
const frozen = read('AN396.json');
const reserve = read('AN397.json').partitions;
const dev = new Set(reserve.development);
const panels = process.argv.includes('--panels');
assert.ok(!(next && panels));
const panel = (f) => reserve.development.indexOf(f) % 2;
const common = rebuild(journal, null);
const archive = [],
  pool = new Map(),
  summary = [];
function encode(r) {
  const key = hash(identity(r.meaning));
  if (!pool.has(key)) pool.set(key, r.meaning);
  return key;
}
const role = (x) => [x.start, x.id, x.relation.motion, x.relation.inertia, x.relation.edge].join('/');
for (const f of new Set(target.map((g) => g.fold))) {
  if (panels && !dev.has(f)) continue;
  const train = panels
    ? { ...journal, events: journal.events.filter((e) => panel(e.fold) === panel(f)) }
    : journal;
  const { rules, prefixes } = dev.has(f) ? rebuild(train, f) : common;
  assert.ok(rules.every((r) => r.proofs.every((w) => w.fold !== f && dev.has(w.fold))));
  const atlas = new Atlas(rules);
  for (const g of target.filter((g) => g.fold === f)) {
    const pilot = new Forecaster(atlas, journal.programs, prefixes);
    const seen = new Set(),
      rows = [],
      memory = new Map();
    const digest = createHash('sha256');
    let all = 0;
    for (let i = 0; i < g.rows.length; ) {
      const tick = g.rows[i].i,
        pending = [];
      while (i < g.rows.length && g.rows[i].i === tick) {
        const { actual, ...x } = g.rows[i++];
        const p = pilot.before(x);
        digest.update(JSON.stringify([x.ref, p.answers, p.chosen]));
        const { B, D, F } = p.answers;
        const rich = p.rich.rule && !p.own ? p.rich.candidates : [];
        const flat = p.flat.rule && !p.own ? p.flat.candidates : [];
        assert.deepEqual(
          rich.map((r) => r.v),
          flat.map((r) => r.v),
        );
        const candidates = rich.map(({ rule, v }) => ({
          key: encode(rule),
          v,
          support: rule.proofs.length,
          score: rule.score,
          conflict: !!rule.counter,
          induced: rule.induced,
          earlier: memory.get(role(x) + '/' + encode(rule)) ?? [],
        }));
        if (candidates.length) assert.ok(equal(candidates[0].v, D));
        const receipt = {
          B,
          D,
          F,
          border: reference(x),
          A: p.answers.A,
          P: p.answers.P,
          candidates,
          ref: x.ref,
          i: x.i,
          level: x.level,
        };
        if (candidates.length)
          Object.assign(receipt, {
            relation: x.relation,
            vectors: x.vectors,
            limits: x.limits,
            prefix: x.prefix,
            track: x.id,
            start: x.start,
            treeChecks: p.rich.checks,
            flatChecks: p.flat.checks,
          });
        pending.push({ x, p, actual, receipt });
      }
      for (const { x, p, actual, receipt: r } of pending) {
        all++;
        if (!seen.has(x.ref) && !prior.has(x.prefix)) {
          rows.push({ ...r, actual });
          for (const c of r.candidates) {
            const k = role(x) + '/' + c.key;
            memory.set(k, [...c.earlier.slice(-2), Number(equal(c.v, actual)) - Number(equal(r.B, actual))]);
          }
        }
        seen.add(x.ref);
        pilot.after(x, p, actual);
      }
    }
    const proof = digest.digest('hex');
    if (!confirm && !panels) assert.equal(proof, frozen.results.find((t) => t.code === g.code).proof);
    const info = { code: g.code, fold: g.fold, split: g.split, readable: all, n: rows.length, proof };
    summary.push(info);
    archive.push({ ...info, rows: panels ? rows.filter((r) => r.candidates.length) : rows });
  }
}
const reserved = archive.filter((g) => panels || !dev.has(g.fold)).flatMap((g) => g.rows);
const calls = reserved.filter((r) => r.candidates.length);
const gains = calls.filter((r) => !equal(r.B, r.actual) && equal(r.D, r.actual));
const harms = calls.filter((r) => equal(r.B, r.actual) && !equal(r.D, r.actual));
const classes = {};
for (const r of calls) {
  const k = equal(r.D, r.B)
    ? 'same'
    : gains.includes(r)
      ? 'correction'
      : harms.includes(r)
        ? 'regression'
        : 'bothMiss';
  const kind =
    !moves(r.D) && moves(r.actual)
      ? 'false stop'
      : !moves(r.actual) && moves(r.D)
        ? 'false motion'
        : r.relation.edge
          ? 'border'
          : r.relation.role === 'unbound'
            ? 'no partner'
            : 'direction or magnitude';
  const key = k + '/' + kind;
  classes[key] = (classes[key] ?? 0) + 1;
}
if (!confirm && !panels) assert.deepEqual([calls.length, gains.length, harms.length], [305, 35, 157]);
const contrast = gains
  .map((w) => ({
    rule: w.candidates[0].key,
    win: w.ref,
    loss: harms.find((l) => l.candidates[0].key === w.candidates[0].key)?.ref,
  }))
  .filter((c) => c.loss);
const name = fresh
  ? repeat
    ? 'AN467'
    : 'AN466'
  : second
    ? 'AN455'
    : first
      ? 'AN454'
      : replicate
        ? 'AN443'
        : next
          ? 'AN442'
          : panels && confirm
            ? 'AN434'
            : panels
              ? 'AN400'
              : confirm
                ? 'AN430'
                : 'AN399';
const digest = store(name, { archive, pool: Object.fromEntries(pool) });
publish(name + '.json', {
  digest,
  ...(panels ? { scope: 'two training panels, development calls only' } : {}),
  summary,
  classes,
  contrast,
  opportunities: calls.length,
  corrected: gains.length,
  broken: harms.length,
});
console.log(name, archive.length, calls.length, gains.length, harms.length, contrast.length);
