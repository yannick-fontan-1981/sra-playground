import { KnowledgeTree } from './knowledge-tree.mjs';
import { principle } from './world-contrast.mjs';
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unary = [
  'outside',
  'unseen',
  'enclosed',
  'anchored',
  'recent',
  'paused',
  'parallel',
  'touching',
  'different',
  'reversal',
  'adjacentEdge',
];
const outputs = ['individual', 'follow', 'stay', 'coast'];
// Role-relative features only. No game identity, absolute position, key or ink is a predictor.
export function describeMotion(tree, q, tick) {
  const a = tree.unique.get(q.a),
    b = tree.unique.get(q.b);
  const d = minus(q.to, q.from),
    gap = minus(q.at, q.from);
  const dist = (i) => Math.max(a.bbox[i] - b.bbox[i + 2], b.bbox[i] - a.bbox[i + 2], 0);
  const joint = q.alternatives[0].models[0].position;
  const facts = {
    outside: q.outside,
    unseen: q.priorResponse === null,
    enclosed: q.relations.includes('container'),
    anchored: !!q.anchor,
    recent: tick === q.learned,
    paused: same(q.inertia, q.at),
    parallel: d[0] * gap[1] === d[1] * gap[0],
    touching: dist(0) + dist(1) <= 1,
    different: !same(joint, q.response),
    reversal: d[0] * b.step[0] + d[1] * b.step[1] < 0,
    adjacentEdge: [a, b].some((p) => p.bbox.some((v, i) => v === (i < 2 ? 0 : tree.size[i - 2] - 1))),
  };
  return { facts, positions: { individual: q.response, follow: joint, stay: q.at, coast: q.inertia } };
}
export function proposal(input) {
  if (
    !input ||
    Object.keys(input).some((k) => !['source', 'when', 'predict'].includes(k)) ||
    !outputs.includes(input.predict) ||
    !Array.isArray(input.when) ||
    input.when.length < 1 ||
    input.when.length > 2 ||
    !input.when.every((k) => typeof k === 'string' && unary.includes(k.replace(/^!/, ''))) ||
    new Set(input.when.map((k) => k.replace(/^!/, ''))).size !== input.when.length
  )
    throw Error('Invalid motion principle');
  const p = principle({ source: input.source, relation: 'assembly' });
  return { ...p, when: [...input.when].sort(), predict: input.predict };
}
export const applies = (r, f) => r.when.every((k) => (k[0] === '!' ? !f[k.slice(1)] : f[k]));
const full = ['different', 'outside', 'unseen', 'enclosed', 'touching', 'parallel', 'reversal'];
const route = (f, features) => ['motion', 'pair', ...features.map((k) => k + Number(f[k]))];
const outcome = (x, k) => Number(same(x.positions[k], x.actual));
function net(x, k) {
  return outcome(x, k) - outcome(x, 'individual');
}
function distinctRows(rows, excluded) {
  if (!Number.isInteger(excluded)) throw Error('Missing target family');
  const samples = rows.filter((x) => x.fold !== excluded && x.actual);
  const recorded = new Map();
  for (const x of samples) {
    const prev = recorded.get(x.id);
    if (prev && JSON.stringify(prev) !== JSON.stringify(x)) throw Error('Conflicting receipt');
    recorded.set(x.id, x);
  }
  return [...recorded.values()];
}
export function recallMotion(rows, excluded, permuted = false, scope = 'full') {
  const features =
    scope === 'edge' ? ['outside'] : scope === 'interior' ? full.filter((k) => k !== 'outside') : full;
  const clean = distinctRows(rows, excluded);
  const trees = outputs.slice(1).map(
    (k) =>
      new KnowledgeTree(
        excluded,
        true,
        clean.map((x, i) => {
          const f = permuted ? clean[(i + Math.floor(clean.length / 2)) % clean.length].facts : x.facts;
          return [route(f, features).join('/'), x.fold, outcome(x, k), outcome(x, 'individual')];
        }),
      ),
  );
  return (f) => {
    let best = { predict: 'individual', margin: 0 };
    for (const [i, t] of trees.entries()) {
      const h = t.echo(route(f, features)),
        margin = t.rank(h);
      if (h && h.yes >= 2 && margin > best.margin) best = { ...h, predict: outputs[i + 1], margin };
    }
    return best;
  };
}
// Learn a single exception to the individual-response model. The target fold
// never enters enumeration, pruning, validation, or support counts.
export function learnException(rows, target, external = []) {
  const train = distinctRows(rows, target);
  const fit = train.filter((x) => x.fold % 4 !== 0),
    valid = train.filter((x) => x.fold % 4 === 0);
  const selectors = unary.flatMap((k) => [k, '!' + k]);
  const rules = [];
  for (const [i, a] of selectors.entries()) {
    for (const b of [null, ...selectors.slice(i + 1)]) {
      if (b && a.replace(/^!/, '') === b.replace(/^!/, '')) continue;
      const when = b ? [a, b] : [a];
      const matched = fit.filter((x) => applies({ when }, x.facts));
      if (!matched.length) continue;
      for (const predict of outputs.slice(1)) {
        const wins = new Set();
        let gain = 0;
        for (const x of matched) {
          const change = net(x, predict);
          gain += change;
          if (change > 0) wins.add(x.fold);
        }
        if (gain > 0 && wins.size >= 2)
          rules.push({ ...proposal({ source: 'induction', when, predict }), gain });
      }
    }
  }
  rules.sort((a, b) => b.gain - a.gain || a.when.length - b.when.length);
  const assess = (r) => {
    const part = valid.filter((x) => applies(r, x.facts));
    const gain = part.reduce((n, x) => n + net(x, r.predict), 0);
    return { ...r, validation: gain, examples: part.length, status: gain > 0 ? 'candidate' : 'withheld' };
  };
  const merged = rules.filter((r) => r.when.length === 1);
  const parent = merged[0] && assess(merged[0]);
  const best = rules[0] && assess(rules[0]);
  const extras = external.map((r) => assess(proposal(r)));
  const choose = (pool) =>
    pool
      .filter((r) => r?.validation > 0)
      .sort((a, b) => b.validation - a.validation || a.when.length - b.when.length)[0] ?? null;
  return {
    generated: rules.length,
    parent,
    best,
    extras,
    induced: choose([parent, best]),
    combined: choose([parent, best, ...extras]),
  };
}
