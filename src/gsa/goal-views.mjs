import { MotionTree } from './motion-tree.mjs';
import { scene } from './effect-laws.mjs';
import { describe, trigger, applies } from './local-trigger.mjs';
import { prepared, predictRelations, relations } from './objective-relations.mjs';
export const groups = ['scene', 'objects', 'time'];
export function rows(s) {
  return Array.from({ length: s.h }, (_, y) => s.pixels.slice(y * s.w, (y + 1) * s.w));
}
const gap = (p, q) =>
  [0, 1].reduce((d, i) => d + Math.max(0, p.bbox[i] - q.bbox[i + 2], q.bbox[i] - p.bbox[i + 2]), 0);
const moved = (a, b) => a.bbox.some((x, i) => x !== b.bbox[i]);
// Match only unique shape/colour signatures in both views. A missing track
// may denote occlusion or ambiguous binding, never proof of destruction.
export function objects(a, b) {
  const x = a.tracks,
    y = b.tracks;
  let approach = false,
    contact = false,
    separate = false,
    align = false,
    shift = 0;
  for (const [k, p] of x) {
    const q = y.get(k);
    if (!q || !moved(p, q)) continue;
    shift++;
    for (const [l, r] of y) {
      if (k === l || !x.has(l)) continue;
      const before = gap(p, x.get(l)),
        after = gap(q, r);
      approach ||= before > after;
      contact ||= before > 1 && after === 1;
      separate ||= before <= 1 && after > 1;
      align ||= [0, 1].some((i) => q.bbox[i] === r.bbox[i] && p.bbox[i] !== x.get(l).bbox[i]);
    }
  }
  return {
    approach,
    contact,
    separate,
    align,
    moves: shift > 0,
    joint: shift > 1,
    ambiguous: b.ambiguous.length > 0,
    trackLost: [...x.keys()].some((k) => !y.has(k)),
    trackFound: [...y.keys()].some((k) => !x.has(k)),
    fewer: y.size < x.size,
    more: y.size > x.size,
  };
}
export function timing(history, i) {
  const last = history.at(-1),
    n = history.length;
  return {
    again: i === last,
    seen: history.includes(i),
    alternation: n >= 2 && i === history[n - 2] && i !== last,
    repeated: n >= 2 && last === history[n - 2],
    changed: n >= 2 && last !== history[n - 2],
    late: n >= 4,
    early: n < 2,
    diverse: new Set(history).size >= 3,
    run: n >= 3 && history.slice(-3).every((j) => j === last),
    cycle: n >= 3 && history[n - 3] === i,
    preceded: n > 0 && history.slice(0, -1).some((j, t) => j === last && history[t + 1] === i),
  };
}
const labels = (f) => Object.keys(f).filter((k) => f[k]);
const prefix = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => ['prepared_' + k, v]));
export function context(origin, current, history) {
  const a = new MotionTree(rows(origin)),
    b = new MotionTree(rows(current));
  const preparedObjects = objects(a, b),
    flags = prepared(origin, current);
  const localObjects = labels(preparedObjects);
  for (const [k, t] of b.tracks) {
    if (!a.tracks.has(k)) continue;
    const p = a.tracks.get(k);
    if (moved(p, t)) localObjects.push('moved/' + t.color + '/' + t.area);
    for (const [l, u] of b.tracks)
      if (k < l && gap(t, u) === 1)
        localObjects.push('adjacent/' + Math.min(u.color, t.color) + '/' + Math.max(u.color, t.color));
  }
  return {
    current,
    history,
    b,
    flags,
    preparedObjects,
    localObjects: [...new Set(localObjects)].sort(),
    before: relations(current),
  };
}
export function facts(ctx, i) {
  const { history } = ctx;
  return {
    scene: describe(ctx.current),
    objects: ctx.localObjects,
    time: [
      ...labels(timing(history, i)),
      ...history
        .slice(-3)
        .reverse()
        .map((j, k) => 'previous/' + (k + 1) + '/' + j),
    ],
  };
}
function literals(x, kind) {
  return kind === 'combined' ? groups.flatMap((k) => x[k].map((t) => k + '/' + t)) : x[kind];
}
export function trainLocal(memory, combine = false) {
  const rules = [];
  for (const p of memory.filter((r) => r.pass)) {
    const negatives = memory.filter((e) => !e.pass && e.i === p.i);
    for (const kind of combine ? [...groups, 'combined'] : groups) {
      // A literal that changes across positives cannot separate all successes.
      const positives = memory.filter((e) => e.pass && e.i === p.i).map((e) => literals(e.facts, kind));
      const stable = (k) => positives.every((x) => x.includes(k)) || positives.every((x) => !x.includes(k));
      const need = trigger(
        positives[0].filter(stable),
        negatives.map((e) => literals(e.facts, kind).filter(stable)),
      );
      if (
        need &&
        !memory.some((e) => e.pass && e.i === p.i && !applies(need, literals(e.facts, kind))) &&
        !rules.some((r) => r.i === p.i && r.kind === kind)
      )
        rules.push({ kind, i: p.i, need });
    }
  }
  return rules;
}
export function votes(rules, x, i) {
  return Object.fromEntries(
    rules.filter((r) => r.i === i).map((r) => [r.kind, applies(r.need, literals(x, r.kind))]),
  );
}
// No names, coordinates, colour numbers or command indices in portable predicates.
export function forecast(ctx, option, command) {
  const { best, i } = option;
  const changes = predictRelations(ctx.before, best);
  const pixels = ctx.current.pixels.slice();
  for (const [k, v] of best) pixels[k] = v;
  const next = best.size ? new MotionTree(rows({ ...ctx.current, pixels })) : ctx.b;
  const action = { point: command.data != null, directional: command.id <= 4, changedFrame: best.size > 0 };
  return {
    i,
    volume: best.size,
    scene: {
      ...action,
      ...ctx.flags,
      ...Object.fromEntries(
        ['filled', 'touch', 'clear', 'line', 'balance', 'mirrorX', 'mirrorY'].map((k) => [
          k,
          changes.some((c) => c.startsWith(k + '/')),
        ]),
      ),
      many: changes.length > 1,
    },
    objects: { ...action, ...prefix(ctx.preparedObjects), ...objects(ctx.b, next) },
    time: { ...action, ...timing(ctx.history, i) },
  };
}
