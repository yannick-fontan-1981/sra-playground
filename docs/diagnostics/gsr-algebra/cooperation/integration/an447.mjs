import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { SituationMemory } from '../../../../../src/gsa/situation-difference.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const current = process.argv.includes('--an457');
const check = current || process.argv.includes('--confirm');
const pairs = current
  ? [
      ['AN457', 'AN466'],
      ['AN458', 'AN467'],
    ]
  : check
    ? [
        ['AN445', 'AN454'],
        ['AN446', 'AN455'],
      ]
    : [
        ['AN349', 'AN399'],
        ['AN397', 'AN430'],
        ['AN433', 'AN442'],
        ['AN435', 'AN443'],
      ];
const data = [],
  stats = [];
for (const [name, base] of pairs) {
  const k = name + '-fresh';
  const sources = new Map(unpack(k, read(k + '.json').sha).map((g) => [g.code, g]));
  const raw = unpack(name === 'AN349' ? 'AN352-fresh' : name + '-observations');
  const { archive } = unpack(base);
  let exact = 0,
    conflicts = 0,
    offers = 0,
    rows = 0,
    changes = 0,
    gain = 0,
    loss = 0;
  for (const g of archive) {
    if (!check && g.split !== 'development') continue;
    const { frames, commands } = sources.get(g.code),
      tests = new Map(g.rows.map((t) => [t.ref, t]));
    const all = Map.groupBy(raw.find((h) => h.code === g.code).rows, (r) => r.i);
    const output = [];
    let tree, book, start;
    const keys = commands.map((c) => JSON.stringify([c.id, c.data ?? null]));
    // Use every earlier observable effect, including the first exposure.
    // L keeps the narrower AN444 definition, based only on comparable records.
    const local = new Map();
    for (const [i, c] of commands.entries()) {
      const [frame, l, credits] = frames[i],
        [next, n, done, status] = frames[i + 1];
      if (l !== n || credits !== done || status !== 'NOT_FINISHED') {
        tree = null;
        continue;
      }
      if (!tree) {
        tree = new MotionTree(frame);
        book = new SituationMemory();
        start = i;
      }
      const scene = hash(frame);
      const indexed = new Map((all.get(i) ?? []).map((r) => [r.id, r]));
      const pending = [];
      for (const p of tree.tracks.values()) {
        const s = {
          scene,
          frame,
          box: p.bbox,
          step: p.step,
          i,
          id: p.id,
          action: keys[i],
          point: c.data != null,
          previous: i > start ? keys[i - 1] : null,
          two: i > start + 1 ? JSON.stringify(keys.slice(i - 2, i)) : null,
        };
        const r = indexed.get(p.id),
          x = tests.get(r?.ref);
        const id = JSON.stringify([scene, s.action, start, p.id, p.bbox]);
        let row;
        if (x?.i === i) {
          const mem = book.before(s, x.B),
            past = local.get(id);
          const L = past?.size === 1 ? [...past.values()][0] : x.B;
          row = { ref: r.ref, prefix: r.prefix, i, level: l, B: x.B, border: x.border, L, ...mem };
          if (mem.match) {
            exact++;
            if (!equal(mem.match, x.B)) {
              changes++;
              gain += +equal(mem.match, x.actual);
              loss += +equal(x.B, x.actual);
            }
          }
          if (mem.ambiguous) conflicts++;
          if (mem.options.length) offers++;
        }
        pending.push({ s, row, id, r, x });
      }
      tree.forecast({ id: c.id, data: c.data ?? null });
      tree.observe(next);
      for (const { s, row, id, r, x } of pending) {
        const v = tree.unique.get(s.id)?.step;
        if (!v) continue;
        book.observe(s, v);
        if (r) {
          if (!local.has(id)) local.set(id, new Map());
          local.get(id).set(v.join(), v);
        }
        if (row) {
          assert.ok(equal(v, x.actual));
          output.push({ ...row, actual: v });
          rows++;
        }
      }
    }
    assert.equal(output.length, g.rows.length);
    data.push({ name, code: g.code, fold: g.fold, split: g.split, rows: output });
  }
  stats.push({ name, rows, exact, conflicts, offers, changes, gain, loss });
  console.log(JSON.stringify(stats.at(-1)));
}
const label = current ? 'AN467-pairs' : check ? 'AN455-pairs' : 'AN447';
const digest = store(label, data);
publish(label + '.json', { digest, stats });
