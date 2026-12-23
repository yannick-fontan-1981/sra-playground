import { MotionTree } from './motion-tree.mjs';
import { verify } from './functional-effects.mjs';
import { agrees } from './cold-analogy.mjs';
const kind = (id) => (id <= 4 ? 'direction' : id === 6 ? 'point' : 'switch');
const compact = (e) => ({ ...e, bits: e.bits.slice(0, -4) });
export function induce(sources, fold) {
  const returns = [],
    clocks = [];
  for (const s of sources) {
    if (s.fold === fold || s.split !== 'development') continue;
    const candidates = [];
    for (const { path, trace, trials } of s.programs) {
      const j = path.length - 3;
      if (j < 0) continue;
      const [a, b, c] = path.slice(j);
      const usable = trials.filter((t) => t.j === j && t.result?.necessary);
      if (!usable.length) continue;
      const strong = usable.filter((t) => t.result.chain);
      // Withdraw both preparatory roles separately. A visible change in B
      // under both interventions adds a second, stronger prediction.
      if (a !== b && a === c && trace[j].effect?.n && trace[j + 1].effect?.n) {
        for (const t of strong)
          returns.push({
            fold: s.fold,
            types: [a, b].map((i) => kind(s.types[i])),
            effects: trace.slice(j, j + 2).map((e) => compact(e.effect)),
            signs: t.result.ab.stable.slice(0, -5).concat(t.result.ab.stable.at(-1)),
          });
      }
      if (
        a !== b ||
        b === c ||
        !path.slice(0, -1).every((i) => i === a) ||
        !trace.slice(0, -1).every((e) => e.effect?.n)
      )
        continue;
      const roles = [a, c].map((i) => kind(s.types[i]));
      if (new Set(roles).size !== 2 || roles.includes('point')) continue;
      candidates.push({ fold: s.fold, dose: path.length - 1, roles, strong: !!strong.length });
    }
    // A longer winning run is not evidence of a longer required duration.
    if (candidates.length) clocks.push(candidates.sort((a, b) => a.dose - b.dose)[0]);
  }
  return { clocks, returns };
}
// Support the B contrast from the player's own paid observations. Repeat
// the witnessed prefix and test the still unseen return A on the third try.
export function recall(templates, commands, runs) {
  const events = runs.flatMap((r) => r.events),
    found = [];
  for (const { events: row } of runs) {
    for (let j = 0; j + 2 < 8 && j + 1 < row.length; j++) {
      const a = row[j],
        b = row[j + 1];
      if (
        a.i === b.i ||
        !a.effect?.n ||
        !b.effect?.n ||
        events.some((e) => e.state === b.after && e.i === a.i)
      )
        continue;
      for (const t of templates) {
        if (t.types[0] !== kind(commands[a.i].id) || t.types[1] !== kind(commands[b.i].id)) continue;
        if (!agrees(t.effects[0], a.effect) || !agrees(t.effects[1], b.effect)) continue;
        const control = events.find((e) => e.state === a.state && e.i === b.i && e.effect);
        if (!control) continue;
        const v = verify(t.signs, b.effect, control.effect);
        if (v.verdict !== 'supported') continue;
        found.push({
          source: t.fold,
          path: [...row.slice(0, j + 2).map((e) => e.i), a.i],
          after: row.slice(0, j + 2).map((e) => e.after),
          score: v.score,
        });
      }
    }
  }
  return found.sort((a, b) => b.score - a.score || a.path.length - b.path.length)[0] ?? null;
}
const center = (b, k) => (b[k] + b[k + 2]) / 2;
const vectors = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];
// Prefer unexplored approaches towards another object. Exclude border
// components (including gauges) and abstain on incompatible equal votes.
export function orient(frame, commands, runs) {
  const used = new Set(runs.flatMap((r) => r.events.map((e) => e.i)));
  const release = commands.findIndex((c, i) => kind(c.id) === 'switch' && !used.has(i));
  if (release < 0) return null;
  const tree = new MotionTree(frame),
    proposals = [];
  const boxes = [...tree.tracks.values()]
    .map((p) => p.bbox)
    .filter((b) => b[0] > 0 && b[1] > 0 && b[2] < frame[0].length - 1 && b[3] < frame.length - 1);
  for (const [a, c] of commands.entries()) {
    if (used.has(a) || kind(c.id) !== 'direction') continue;
    const [dx, dy] = vectors[c.id - 1],
      k = dx ? 0 : 1;
    for (const box of boxes)
      for (const target of boxes) {
        const width = box[k + 2] - box[k] + 1;
        if (width <= target[k + 2] - target[k] + 1) continue;
        const delta = (dx || dy) * (center(target, k) - center(box, k));
        if (delta <= 0) continue;
        const gap = Math.abs(center(target, 1 - k) - center(box, 1 - k));
        const score = width / (1 + delta + gap);
        proposals.push({ a, b: release, box, target, k, delta, score });
      }
  }
  proposals.sort((a, b) => b.score - a.score);
  const best = proposals[0];
  if (!best || proposals.some((p) => p.a !== best.a && p.score === best.score)) return null;
  return best;
}
export function duration(clocks) {
  if (!clocks.length) return null;
  const votes = new Map();
  for (const c of clocks) votes.set(c.fold, Math.min(votes.get(c.fold) ?? Infinity, c.dose));
  return Math.round([...votes.values()].reduce((n, k) => n + k, 0) / votes.size);
}
export function dispatch(plan, events, arm, frame) {
  const { clocks, route, geometry: g } = plan,
    n = events.length;
  if (route && !['spatial', 'single'].includes(arm)) {
    if (n >= route.path.length || events.some((e, i) => e.after !== route.after[i])) return null;
    return {
      i: arm === 'wrong' && n === route.path.length - 1 ? route.path.at(-2) : route.path[n],
      kind: 'return',
    };
  }
  if (!g) return null;
  const local = arm === 'spatial' || arm === 'single';
  let dose = local ? 1 : duration(arm === 'strong' ? clocks.filter((c) => c.strong) : clocks);
  if (!dose || n >= 8 || events.some((e) => e.i !== g.a || !e.effect?.n)) return null;
  if (arm === 'wrong') dose = dose === 1 ? 2 : dose - 1;
  if (arm === 'spatial' && n) {
    const end = events[0].measure?.box;
    const start = g.box;
    if (end && end.every((v, i) => v === start[i])) {
      // The sensor returns the moving box BEFORE the gesture.
      const next =
        events[1]?.measure?.box ??
        [...new MotionTree(frame).tracks.values()]
          .map((t) => t.bbox)
          .find(
            (b) =>
              b[1 - g.k] === start[1 - g.k] &&
              b[3 - g.k] === start[3 - g.k] &&
              b[g.k + 2] - b[g.k] === start[g.k + 2] - start[g.k],
          );
      if (next) {
        const stride = Math.abs(center(next, g.k) - center(start, g.k));
        if (stride) dose = Math.min(7, Math.max(1, Math.round(g.delta / stride)));
      }
    }
  }
  return { i: n >= dose ? g.b : g.a, kind: n >= dose ? 'switch' : 'prepare', dose };
}
