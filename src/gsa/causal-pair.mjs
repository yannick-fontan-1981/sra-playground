import { project } from './intervention-effects.mjs';
import { scene } from './effect-laws.mjs';
import { jointGoal, satisfaction, attribution } from './joint-effects.mjs';

function apply(frame, delta) {
  const out = frame.map((row) => [...row]),
    w = frame[0].length;
  for (const [i, v] of delta) out[Math.floor(i / w)][i % w] = v;
  return out;
}
const toPoint = (w, [k, v]) => [k % w, Math.floor(k / w), v];
export function proposal(block, frame, allowed, method = 'compose', skip = new Set()) {
  const s = scene(frame),
    legal = allowed.filter((i) => block.specific[i]);
  const deltas = block.specific.map((m, i) =>
    legal.includes(i) ? project(block, s, i, method !== 'fixed') : null,
  );
  const actions = legal.filter((i) => deltas[i].size);
  if (actions.length < 2) return null;
  const first = new Map(actions.map((i) => [i, apply(frame, deltas[i])]));
  if (method === 'fixed')
    return jointGoal(
      frame,
      deltas.map((d, i) => (d ? (first.get(i) ?? frame) : null)),
    );
  const choices = [];
  const states = new Map(actions.map((i) => [i, scene(first.get(i))]));
  const second = new Map();
  const forecast = (a, b) => {
    const key = a + '/' + b;
    if (!second.has(key)) second.set(key, project(block, states.get(a), b));
    return second.get(key);
  };
  const end = (a, b, k) => forecast(a, b).get(k) ?? states.get(a).pixels[k];
  for (const a of actions)
    for (const b of actions) {
      if (a === b || skip.has(a + '/' + b)) continue;
      // AB and BB share the last gesture. AB and AA share the first.
      // Require two disjoint assignments whose absence is predicted separately.
      const left = [...deltas[a]].filter(
        ([k, v]) => !deltas[b].has(k) && end(a, b, k) === v && end(b, b, k) !== v,
      );
      if (!left.length) continue;
      const right = [...forecast(a, b)].filter(
        ([k, v]) => !deltas[a].has(k) && v !== s.pixels[k] && end(a, a, k) !== v,
      );
      if (!right.length) continue;
      const selective =
        left.every(([k, v]) => end(a, a, k) === v) && right.every(([k, v]) => end(b, b, k) === v);
      const score =
        Number(selective) * 2 +
        Math.min(left.length / deltas[a].size, right.length / forecast(a, b).size) +
        0.1 * Math.log2(1 + Math.min(left.length, right.length));
      choices.push({
        seq: [a, b],
        domains: [left, right].map((d) => d.map((t) => toPoint(s.w, t))),
        score,
        selective,
      });
    }
  return choices.sort((a, b) => b.score - a.score)[0] ?? null;
}
export function judge(plan, outcomes) {
  const { aa, ab, ba, bb } = outcomes;
  if (!aa || !ab || !bb) return null;
  const [pair, left, right] = [ab, aa, bb].map((f) => satisfaction(f, plan.domains));
  const reverse = ba ? satisfaction(ba, plan.domains) : null;
  return {
    ...attribution(pair, left, right),
    pair,
    left,
    right,
    reverse,
    orderRequired: reverse === null ? null : pair.every(Boolean) && !reverse.every(Boolean),
  };
}
