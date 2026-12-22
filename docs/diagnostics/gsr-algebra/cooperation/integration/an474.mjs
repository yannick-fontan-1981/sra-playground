import { games, start, comparable, progress, step, digest } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { opening, outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { nominate } from '../../../../../src/gsa/opening-priority.mjs';
import { anticipate } from '../../../../../src/gsa/opening-reaction.mjs';
import { describe, nominateContrast } from '../../../../../src/gsa/contrast-analogy.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import assert from 'node:assert/strict';
const library = unpack('AN472'),
  policy = read('AN457.json');
const old = read('AN465b.json').fits,
  reaction = read('AN465c.json').fits;
const level = process.argv.includes('--fourth') ? 4 : 1;
const previous = new Set(
  ['AN465', 'AN465-second', 'AN465-third'].flatMap((n) => unpack(n).map((t) => t.prefix)),
);
const receipts = [],
  unavailable = [];
for (const g of games) {
  let scene;
  try {
    scene = await start(g.code, level);
  } catch (e) {
    if (level === 1) throw e;
    unavailable.push([g.code, String(e.message).slice(0, 120)]);
    continue;
  }
  const { b, commands } = scene,
    frame = b.frame,
    legal = b.availableActionIds,
    key = hash(frame);
  const position = policy.partitions.development.indexOf(g.fold);
  const fit = position < 0 ? 0 : 1 + (position % 2);
  const sizes = Object.fromEntries([...new MotionTree(frame).tracks].map(([k, t]) => [k, t.area]));
  const locks = commands.map((c, i) => {
    const a = opening(frame, c, legal),
      roles = describe(frame, legal, c);
    const A = nominateContrast(roles, library, g.fold, key);
    assert.ok(!A?.donors.includes(g.fold));
    const { best, geometry } = nominate(a, old[fit]);
    function bind(t) {
      return t ? { role: a[t.i].role, v: t.v, p: t.p ?? 0 } : null;
    }
    // Probe all initial interventions with a second gesture. Alternate
    // repeating, pointing at a visible element, and another legal gesture.
    const point = commands.findIndex((x) => x.id === 6);
    const probe = i % 3 === 0 ? i : i % 3 === 1 && point >= 0 ? point : (i + 1) % commands.length;
    return {
      c,
      probe,
      A,
      B: bind(best),
      G: bind(geometry),
      p: anticipate(a, reaction[fit]).p,
      prior: previous.has(hash([frame, legal, c])),
    };
  });
  const seal = hash(locks);
  const rows = [];
  for (const lock of locks) {
    const { d, end } = await scene.run(lock.c);
    const ok = comparable(b, end);
    const row = {
      ...lock,
      actual: ok ? Object.fromEntries(outcome(frame, end.frame)) : null,
      same: scene.root === digest(end),
      next: digest(end),
      progress: progress(b, end),
    };
    rows.push(row);
    const c = commands[lock.probe];
    if (!ok || !end.availableActionIds.includes(c.id)) continue;
    const before = end.frame;
    const final = await step(d, c);
    row.after = digest(final);
    row.response = comparable(end, final) ? Object.fromEntries(outcome(before, final.frame)) : null;
    row.progress2 = progress(b, final);
  }
  assert.equal(seal, hash(locks));
  receipts.push({ code: g.code, level, fold: g.fold, split: g.split, scene: key, sizes, seal, rows });
}
const tag = level === 1 ? 'AN474' : 'AN474-fourth';
const stats = {
  games: receipts.length,
  actions: receipts.flatMap((g) => g.rows).length,
  probes: receipts.flatMap((g) => g.rows).filter((r) => r.after).length,
};
publish(tag + '.json', {
  digest: store(tag, receipts),
  level,
  stats,
  unavailable,
  library: read('AN472.json').digest,
});
console.log(tag, stats, unavailable.length);
