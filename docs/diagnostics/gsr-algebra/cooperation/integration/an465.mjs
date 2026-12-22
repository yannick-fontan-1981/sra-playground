import { registerHooks } from 'node:module';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { opening, forecastRole, suggest, outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
let seed;
registerHooks({
  load(url, ctx, next) {
    const source = next(url, ctx);
    if (url.includes('/src/games/') && url.endsWith('/backend.ts'))
      source.source = String(source.source).replace(
        'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;',
        'const seed = ' + seed + ';',
      );
    return source;
  },
});
const { models } = read('AN464.json'),
  policy = read('AN457.json');
const index = unpack('AN463');
const prior = models.map((m) => new Set(index.filter((e) => m.folds.includes(e.f)).map((e) => e.prefix)));
const select = (fold) => {
  const i = policy.partitions.development.indexOf(fold);
  return i < 0 ? 0 : 1 + (i % 2);
};
import { nominate } from '../../../../../src/gsa/opening-priority.mjs';
import { anticipate } from '../../../../../src/gsa/opening-reaction.mjs';
const reactions = process.argv.includes('--third') ? read('AN465c.json').fits : null;
const level = reactions ? 3 : process.argv.includes('--second') ? 2 : 1;
const fits = level >= 2 ? read('AN465b.json').fits : null;
const historical = level >= 2 ? new Set(unpack('AN465').map((t) => t.prefix)) : new Set();
if (reactions) for (const t of unpack('AN465-second')) historical.add(t.prefix);
const trials = [],
  unavailable = [];
function freeze(g, frame, legal, c) {
  const j = select(g.fold),
    m = models[j];
  assert.ok(!m.folds.includes(g.fold));
  const prefix = hash([frame, legal, c]);
  const initial = opening(frame, c, legal);
  const pick = fits ? nominate(initial, fits[j]) : null;
  const roles = initial.map((r, i) => {
    const a = forecastRole(r, m),
      b = suggest(r, m);
    const extra = pick
      ? {
          nominated: pick.best?.i === i ? pick.best.v : [0, 0],
          oneGeometry: pick.geometry?.i === i ? pick.geometry.v : [0, 0],
          opposite: pick.best?.i === i ? pick.best.v.map((n) => -n) : [0, 0],
        }
      : {};
    return { ...extra, role: hash(r.role), ...a, ...b, reversed: b.transfer.map((z) => -z) };
  });
  return {
    ...(fits ? { pick, level, scene: hash(frame) } : {}),
    ...(reactions ? { prediction: anticipate(initial, reactions[j]) } : {}),
    prefix,
    overlap: prior[j].has(prefix) || historical.has(prefix),
    roles,
    proof: hash(roles),
  };
}
function judge(g, tag, i, c, pre, frame, next, comparable) {
  const result = comparable ? new Map([...outcome(frame, next)].map(([k, v]) => [hash(k), v])) : new Map();
  assert.equal(hash(pre.roles), pre.proof);
  trials.push({
    tag,
    code: g.code,
    fold: g.fold,
    split: g.split,
    i,
    action: c.id,
    comparable,
    ...pre,
    roles: pre.roles.map((r) => ({ ...r, actual: result.get(r.role) ?? null })),
  });
}
// Fresh native forks never see another branch's result. All commands are
// bound to the same input and their hypotheses sealed before the first step.
if (!process.argv.includes('--history')) {
  for (const g of read('AN313.json').games) {
    seed = Number.parseInt(hash(policy.seeds.trajectory + g.code).slice(0, 8), 16);
    const load = async () => {
      const d = createGameDispatcher(loadLegacy);
      const b = await d.dispatch({ type: 'load', code: g.code, level });
      if (fits) assert.equal(b.level, level, g.code);
      return { d, b };
    };
    let start;
    try {
      start = await load();
    } catch (e) {
      if (!fits) throw e;
      unavailable.push({ code: g.code, message: String(e.message).slice(0, 120) });
      continue;
    }
    const { b } = start,
      frame = b.frame,
      legal = b.availableActionIds;
    const inputs = legal.filter((id) => id >= 1 && id <= 5).map((id) => ({ id, data: null }));
    if (legal.includes(6)) {
      const candidate = [...new MotionTree(frame).tracks.values()]
        .sort((a, b) => a.area - b.area)
        .slice(0, 3)
        .map(({ bbox: [l, t, r, u] }) => ({ x: Math.floor((l + r) / 2), y: Math.floor((t + u) / 2) }));
      candidate.push({
        x: parseInt(hash(seed + 'x').slice(0, 8), 16) % frame[0].length,
        y: parseInt(hash(seed + 'y').slice(0, 8), 16) % frame.length,
      });
      for (const data of new Map(candidate.map((p) => [hash(p), p])).values()) inputs.push({ id: 6, data });
    }
    const locked = inputs.map((c) => freeze(g, frame, legal, c));
    for (const [j, c] of inputs.entries()) {
      const { d, b: initial } = await load();
      assert.equal(hash([initial.frame, initial.availableActionIds]), hash([frame, legal]));
      const end = await d.dispatch({ type: 'action', actionId: c.id, data: c.data ?? undefined });
      judge(
        g,
        'fork',
        0,
        c,
        locked[j],
        frame,
        end.frame,
        end.state === 'NOT_FINISHED' && b.level === end.level && b.levelsCompleted === end.levelsCompleted,
      );
    }
  }
} else {
  for (const id of ['AN457', 'AN458']) {
    const k = id + '-fresh';
    for (const g of unpack(k, read(k + '.json').sha)) {
      const seen = new Set();
      for (const [i, c] of g.commands.entries()) {
        const key = hash(c);
        if (seen.has(key)) continue;
        seen.add(key);
        const [frame, l, score, , legal] = g.frames[i];
        const pre = freeze(g, frame, legal, c);
        const [next, n, total, status] = g.frames[i + 1];
        judge(g, id, i, c, pre, frame, next, l === n && score === total && status === 'NOT_FINISHED');
      }
    }
  }
}
const label = reactions
  ? 'AN465-third'
  : fits
    ? 'AN465-second'
    : process.argv.includes('--history')
      ? 'AN465-history'
      : 'AN465';
const digest = store(label, trials);
const stats = {
  games: new Set(trials.map((t) => t.code)).size,
  events: trials.length,
  overlaps: trials.filter((t) => t.overlap).length,
};
publish(label + '.json', {
  digest,
  stats,
  model: hash(reactions ?? fits ?? models),
  ...(fits ? { unavailable } : {}),
});
console.log(label, stats);
