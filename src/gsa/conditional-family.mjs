import { Beliefs } from './revisable-world.mjs';
import { forecastWindow, rebase } from './event-windows.mjs';
import { equal } from './learn-motion.mjs';
import { vector } from './vector-laws.mjs';
// A branch shares a relation across observations. Its displacement origin,
// role assignment and coordinate convention always belong to the target.
export const signature = ({ filter, mode }) => [filter, mode].join('/');
export function family(sources) {
  const g = new Beliefs(),
    models = new Map(),
    seen = new Set();
  const root = g.define('displacement', { entity: 'component', phenomenon: 'delayed motion', unit: 'cell' });
  for (const { source, rule, ref } of sources) {
    if (seen.has(ref)) continue;
    seen.add(ref);
    const k = signature(rule);
    if (!models.has(k)) {
      models.set(k, new Set());
      g.define(k, { filter: rule.filter, mode: rule.mode, local: ['binding', 'frame', 'offset', 'span'] });
      g.justify('branch/' + k, root, [k]);
    }
    const proofs = models.get(k);
    if (proofs.has(source)) continue;
    proofs.add(source);
    const id = g.define('receipt/' + ref, { ref });
    g.justify('seen/' + ref, id, [], source);
    g.justify('induction/' + ref, k, [id]);
  }
  return g;
}
export function inherit(graph, horizon) {
  const out = [];
  for (const [k, body] of graph.claims) {
    if (!body?.filter || !graph.explain(k).valid) continue;
    for (const mode of new Set([body.mode, 'last', 'sum', 'inverse']))
      for (const filter of [body.filter, body.filter === 'impulse' ? 'point' : 'impulse'])
        for (const orientation of ['response', 'neg', 'right', 'left']) {
          const rule = { mode, filter, orientation, span: horizon, offset: [0, 0] };
          if (!out.some((r) => JSON.stringify(rule) === JSON.stringify(r))) out.push(rule);
        }
  }
  return out;
}
const orient = (r, events) =>
  events.map((e) => ({
    ...e,
    v: e.v
      ? vector(r.orientation === 'response' ? 'response' : [r.orientation, 'response'], {
          vectors: { response: e.v },
        })
      : null,
  }));
export const predict = (r, x) =>
  !r || !x.anchor || !x.bound ? null : forecastWindow(r, orient(r, x.events));
export function specialize(rules, seed) {
  if (!seed.anchor || !seed.bound || !seed.actual) return [];
  return rules.map((r) => rebase(r, orient(r, seed.events), seed.actual)).filter(Boolean);
}
export function discriminate(rules, probes) {
  let best = null;
  for (const probe of probes) {
    const bins = new Map();
    for (const r of rules) {
      const v = predict(r, probe);
      if (!v) break;
      bins.set(v.join(), 1 + (bins.get(v.join()) ?? 0));
    }
    if ([...bins.values()].reduce((a, b) => a + b, 0) !== rules.length || bins.size < 2) continue;
    const worst = Math.max(...bins.values());
    if (!best || worst < best.worst) best = { probe, worst };
  }
  return best;
}
export function revise(rules, x, effect) {
  if (!effect) return rules;
  return rules.filter((r) => {
    const v = predict(r, x);
    return !v || equal(v, effect);
  });
}
// Local, reversible trust. Evidence with a shared origin counts only once.
// Branch scope comes from the tested relation, never the name of a game.
export class Review {
  constructor(log = []) {
    this.log = [];
    this.state = new Map();
    this.seen = new Set();
    for (const e of log) this.record(e);
  }
  record({ branch, origin, value }) {
    if (!branch || !origin || ![-1, 0, 1].includes(value)) throw Error('invalid evidence');
    const key = JSON.stringify([branch, origin]);
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.log.push({ branch, origin, value });
    const old = this.state.get(branch) ?? 0;
    this.state.set(branch, value < 0 ? -1 : value > 0 ? Math.min(2, old + 1) : old);
  }
  permits(branch) {
    return (this.state.get(branch) ?? 0) > 0;
  }
}
