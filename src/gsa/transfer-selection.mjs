import { induce, facts, inspect } from './applicability.mjs';
import { equal } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
import { relevance } from './source-impact.mjs';

function describe(x, c, pool) {
  const t = facts(x, c, pool[c.key]);
  return t ? { ...t, ...x.contact } : null;
}
function state(t) {
  return Object.fromEntries(
    Object.entries(t).filter(
      ([k]) => !k.includes('proposal') && !['agreement', 'constructed', 'contested', 'many'].includes(k),
    ),
  );
}
export function fit(groups, pool) {
  const motion = [],
    displacement = [],
    seen = new Set();
  for (const g of groups) {
    if (g.split !== 'development') throw Error('held out');
    for (const { actual, ...x } of g.rows) {
      if (!x.candidates.length || seen.has(x.ref)) continue;
      seen.add(x.ref);
      const e = { f: g.fold, ref: x.ref };
      const mobile = moves(actual);
      const variants = new Map();
      for (const c of x.candidates) {
        const t = describe(x, c, pool);
        if (!t) throw Error('contradictory binding');
        if (c === x.candidates[0]) motion.push({ ...e, t: state(t), w: 1, y: mobile ? 1 : 2 });
        if (!mobile || equal(c.v, x.B) || variants.has(c.v.join())) continue;
        variants.set(c.v.join(), { ...e, t, y: Number(equal(c.v, actual)) + 2 * Number(equal(x.B, actual)) });
      }
      for (const row of variants.values()) displacement.push({ ...row, w: 1 / variants.size });
    }
  }
  const activity = induce(motion),
    vector = induce(displacement);
  if (activity.interrupted || vector.interrupted) throw Error('budget');
  return {
    activity,
    vector,
    n: motion.length,
    moving: motion.filter((t) => t.y === 1).length,
    contrasts: displacement.length,
  };
}
// In the binary activity tree gain = (positive-negative)/(n+4).
// In the moving-only tree p - gain is the probability of the local vector.
export function difference(p, leaf, localMoving, remoteMoving) {
  const local = localMoving ? p * (leaf.p - leaf.gain) : 1 - p;
  const remote = remoteMoving ? p * leaf.p : 1 - p;
  return { local, remote, delta: remote - local };
}
export function select(x, pool, model, ledger, excluded) {
  if ('actual' in x || !x.candidates.length) throw Error('need pre-outcome candidates');
  const { B } = x,
    options = [];
  const head = x.candidates[0];
  const activity = inspect(model.activity.tree, state(describe(x, head, pool)));
  const p = activity.missing ? null : (1 + activity.gain) / 2;
  for (const c of x.candidates) {
    if (equal(c.v, B)) continue;
    const leaf = inspect(model.vector.tree, describe(x, c, pool));
    if (p == null || leaf.missing || leaf.groups < 2) continue;
    const impact = relevance(x, c, ledger, model.credit, excluded);
    const estimates = difference(p, leaf, moves(B), moves(c.v));
    const margin = 1 / Math.sqrt(leaf.n + 4);
    // The source evidence represents a vote for this mapping, shrunk by
    // independent recipient count. Keep effects separate for ablations.
    const sign = moves(B) === moves(c.v) ? 0 : 1;
    const localProof = c.earlier.filter((n) => n > 0).length >= 2 && !c.earlier.includes(-1);
    const verified = x.witness && equal(x.witness.v, c.v);
    const stopRisk = moves(B) && !moves(c.v);
    const risk = stopRisk && !localProof ? estimates.local : 0;
    const score = verified ? 1 : x.witness ? -1 : estimates.delta - risk;
    const adjusted = x.witness ? score : score + impact.benefit + (sign * impact.activity) / 2;
    options.push({
      key: c.key,
      v: c.v,
      impact,
      ...estimates,
      adjusted,
      score,
      localProof,
      verified: !!verified,
      margin,
      groups: leaf.groups,
      path: leaf.path,
    });
  }
  const best = (k) => options.reduce((a, b) => (!a || b[k] > a[k] ? b : a), null);
  const rank = best('remote'),
    joint = best('score'),
    causal = best('adjusted');
  const eligible = (o) => o && o.groups >= 2 && activity.groups >= 2;
  const first = x.candidates.find((c) => moves(c.v) !== moves(B));
  const M = first && p != null && (moves(first.v) ? p > 0.5 : p < 0.5) ? first.v : B;
  const J = eligible(joint) && joint.score > joint.margin ? joint.v : B;
  // A source earns a departure from inertia only through a positive
  // intervention contrast or repeated local support for that transformation.
  const supported = causal && (causal.impact.benefit > 0 || causal.localProof || causal.verified);
  const C = eligible(causal) && supported && causal.adjusted > causal.margin ? causal.v : B;
  return {
    p,
    M,
    R: rank?.v ?? B,
    J,
    N: joint?.localProof || joint?.verified ? J : B,
    C,
    causal,
    joint,
    rank,
    missing: activity.missing,
    alternatives: options.length,
  };
}
