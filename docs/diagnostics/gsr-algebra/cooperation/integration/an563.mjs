import assert from 'node:assert/strict';
import { start, digest, step, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { identify, locate, verify } from '../../../../../src/gsa/factorial-effects.mjs';
const controls = new Map(
  [0, 1, 2].flatMap((j) => read('AN560-' + j + '.json')).map((g) => [g.code, g.arms.compose]),
);
const seeds = new Map(read('AN553.json').games.map((g) => [g.code, g]));
const held = new Set(
  ['AN549', 'AN551-pairs']
    .flatMap((n) => read(n + '.json').records)
    .filter((t) => t.state)
    .map((t) => t.state),
);
for (const r of read('AN535.json').rows) held.add(r.state);
const archive = new Map(unpack('AN505').map((g) => [g.code, g.blocks.map((b) => b.origin.digest)]));
const rows = [];
for (const j of [0, 1, 2])
  for (const g of unpack('AN541-' + j)) {
    const { code, split, traces } = g;
    const previous = controls.get(code);
    if (!previous) continue;
    const [a, b] = previous.seq;
    const trial = await start(code, 1);
    const seed = seeds.get(code);
    const row = { code, split, seq: [a, b], calls: 0 };
    rows.push(row);
    async function reset({ prefix, state }) {
      let d,
        f = trial.b;
      for (const i of prefix) {
        if (!d) {
          const r = await trial.run(trial.commands[i]);
          d = r.d;
          f = r.end;
        } else f = await step(d, trial.commands[i]);
        row.calls++;
      }
      assert.equal(digest(f), state);
      return { f, d };
    }
    async function matrix(where, check) {
      const outcomes = [],
        receipts = [];
      for (const tag of ['aa', 'ab', 'ba', 'bb', 'ab']) {
        let { f, d } = await reset(where);
        for (const i of [...tag].map((c) => (c === 'a' ? a : b))) {
          if (!comparable(trial.b, f) || !f.availableActionIds.includes(trial.commands[i].id)) return null;
          if (!d) {
            const r = await trial.run(trial.commands[i]);
            d = r.d;
            f = r.end;
          } else f = await step(d, trial.commands[i]);
          row.calls++;
        }
        if (check) assert.equal(digest(f), previous.traces[tag].after);
        if (!comparable(trial.b, f)) return null;
        receipts.push(digest(f));
        outcomes.push(f.frame);
      }
      assert.equal(receipts[1], receipts[4]);
      if (!check) row.receipts = receipts.slice(0, 4);
      return identify(outcomes.slice(0, 4));
    }
    const groups = await matrix(seed, true);
    if (!groups) continue;
    const source = scene((await reset(seed)).f.frame);
    const entries = Object.entries(groups).filter(([, m]) => m.size);
    row.counts = Object.fromEntries(entries.map(([k, v]) => [k, v.size]));
    if (!entries.length) continue;
    const candidates = traces
      .flatMap((run) =>
        run.slice(0, 7).map(({ state }, t) => ({ state, prefix: run.slice(0, t).map((e) => e.i) })),
      )
      .filter((t) => t.state !== seed.state && !archive.get(code).includes(t.state) && !held.has(t.state));
    const dest = candidates.sort(
      (x, y) => Number(y.prefix.length > seed.prefix.length) - Number(x.prefix.length > seed.prefix.length),
    )[0];
    if (!dest) continue;
    const target = scene((await reset(dest)).f.frame);
    if (hash(source.pixels) === hash(target.pixels)) continue;
    const tests = entries.map(([k, m]) => ({ k, fixed: m, anchored: locate(m, source, target, true) }));
    row.dest = dest;
    row.seal = hash(tests.map((t) => [t.k, [...t.fixed], t.anchored ? [...t.anchored] : null]));
    const actual = await matrix(dest, false);
    if (!actual) continue;
    row.validation = Object.fromEntries(
      tests.map(({ k, fixed, anchored }) => [
        k,
        { fixed: verify(fixed, actual[k]), anchored: verify(anchored, actual[k]) },
      ]),
    );
  }
const total = {
  games: rows.length,
  calls: rows.reduce((n, r) => n + r.calls, 0),
  source: rows.filter((r) => r.counts).length,
  validated: rows.filter((r) => r.validation).length,
};
publish('AN563.json', { total, rows });
console.log(JSON.stringify(total));
