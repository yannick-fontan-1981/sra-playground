import { equal, stationary } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
const bases = [
  'response',
  'drift',
  'older',
  'earlier',
  'prior',
  'companion',
  'companionPrior',
  'gap',
  'pointer',
  'consensus',
];
export const primitives = ['stop', 'response', 'drift'];
// AST with typed vector leaves. No color, position, command label or game key.
export function generate(limit = 4096) {
  const programs = ['stop', ...bases];
  const turns = [];
  for (const op of ['neg', 'left', 'right', 'flipX', 'flipY', 'unit', 'bound', 'bounce']) {
    for (const b of bases) {
      const term = [op, b];
      programs.push(term);
      if (op === 'left' || op === 'right') turns.push(term);
    }
  }
  for (const [i, b] of bases.entries())
    for (const [j, c] of [...bases, ...turns].entries()) {
      if (i <= j) programs.push(['plus', b, c]);
      if (i !== j) programs.push(['minus', b, c]);
    }
  return { programs: programs.slice(0, limit), interrupted: programs.length > limit };
}
export const complexity = (p) =>
  typeof p === 'string' ? 1 : 1 + p.slice(1).reduce((s, q) => s + complexity(q), 0);
export function vector(p, x) {
  if (p === 'stop') return stationary;
  if (typeof p === 'string') return x.vectors[p] ?? null;
  const [op, l, r] = p;
  const a = vector(l, x);
  if (!a) return null;
  const [u, v] = a;
  switch (op) {
    case 'neg':
      return [-u, -v];
    case 'left':
      return [-v, u];
    case 'right':
      return [v, -u];
    case 'flipX':
      return [-u, v];
    case 'flipY':
      return [u, -v];
    case 'unit':
      return [Math.sign(u), Math.sign(v)];
    case 'bound':
      return a.map((z, i) => Math.max(x.limits[0][i], Math.min(z, x.limits[1][i])));
    case 'bounce':
      return a.map((z, i) => (z < x.limits[0][i] || z > x.limits[1][i] ? -z : z));
    case 'plus':
    case 'minus': {
      const b = vector(r, x);
      return b ? a.map((z, i) => z + (op === 'plus' ? b[i] : -b[i])) : null;
    }
    default:
      throw Error('Invalid vector expression');
  }
}
export function project(p, x) {
  const d = vector(p, x);
  return d && d.every((z, i) => Number.isInteger(z) && z >= x.limits[0][i] && z <= x.limits[1][i]) ? d : null;
}
export const reference = (x) => (x.relation.edge ? stationary : x.vectors.response);
export const dynamic = (x) => moves(x.vectors.response) || moves(x.vectors.drift) || moves(x.vectors.older);
export function frames(x) {
  const r = x.relation;
  const base = [
    ['motion', r.motion],
    ['edge', r.edge],
  ];
  const sub = [...base, ['inertia', r.inertia]];
  return [
    base,
    sub,
    ...['role', 'recent', 'matched', 'repeated', 'action', 'cohort', 'anchor'].map((k) => [
      ...sub,
      [k, r[k]],
    ]),
  ];
}
export const guardKey = (g) => JSON.stringify(g);
// Score only measured disagreements. Redundant predictions cannot beat their
// parent. Invalid projections abstain. Include wrong alternatives in the cost.
export function contest(x, programs) {
  const hits = [],
    misses = [],
    ref = reference(x),
    priorHit = equal(ref, x.actual);
  if (!dynamic(x)) return { hits, misses };
  for (let i = 0; i < programs.length; i++) {
    const v = project(programs[i], x);
    if (!v || equal(ref, v)) continue;
    if (equal(v, x.actual)) hits.push(i);
    else if (priorHit) misses.push(i);
  }
  return { hits, misses };
}
export function synthesize(samples, programs, { minimum = 2 } = {}) {
  const scores = new Int32Array(programs.length),
    wins = new Uint32Array(programs.length);
  for (const r of samples) {
    const { hits, misses } = contest(r, programs);
    for (const k of hits) {
      scores[k]++;
      wins[k]++;
    }
    for (const k of misses) scores[k]--;
  }
  return programs
    .map((law, i) => ({ law, wins: wins[i], net: scores[i], cost: complexity(law) }))
    .filter((r) => r.net >= minimum)
    .sort((a, b) => b.net - a.net || a.cost - b.cost);
}
