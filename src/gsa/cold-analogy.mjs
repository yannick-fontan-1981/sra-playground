import { assignments } from './program-transfer.mjs';
import { setting, challenge, difference } from './causal-sensor.mjs';
import { choose } from './finish-policy.mjs';
import { RivalEffects } from './rival-effects.mjs';
import { scene } from './effect-laws.mjs';
export const shape = (ids) =>
  ids.map((id, i) => ({
    type: id === 6 ? 'point' : id === 5 ? 'other' : 'direction',
    features:
      id === 6
        ? [ids.slice(0, i).filter((k) => k === 6).length / Math.max(1, ids.filter((k) => k === 6).length - 1)]
        : [1, 2, 3, 4].map((k) => Number(k === id)),
  }));
export function nominate(library, fold, frame, commands, natural = false) {
  const target = shape(commands.map((c) => c.id)),
    context = setting(frame),
    candidates = [];
  for (const source of library) {
    if (source.fold === fold || source.split !== 'development') continue;
    const original = shape(source.commands);
    const gap =
      source.context.reduce((sum, x, k) => sum + Math.abs(x - context[k]) / Math.max(1, x, context[k]), 0) /
      context.length;
    const maps = new Map();
    for (const { seq, j, other, delta, expected, contrast } of source.pairs) {
      if (natural && j !== 0) continue;
      const roles = [...new Set([...seq, other])],
        key = roles.join('/');
      if (!maps.has(key)) maps.set(key, assignments(roles, original, target)[0]);
      const binding = maps.get(key);
      if (!binding) continue;
      const mapped = seq.map((i) => binding.map[i]);
      const evidence = delta.filter(Boolean).length;
      // Favour a short genuine preparation and a contrast on several observables.
      const cost =
        gap +
        binding.cost / roles.length +
        0.04 * Math.abs(source.commands.length - target.length) +
        0.05 * Math.abs(j - 1) +
        0.018 * seq.length -
        0.03 * Math.min(4, evidence);
      candidates.push({
        fold: source.fold,
        source: source.idx,
        seq: mapped,
        j,
        other: binding.map[other],
        delta,
        expected,
        contrast,
        cost,
      });
    }
  }
  candidates.sort((a, b) => a.cost - b.cost);
  if (!natural) return candidates[0] ?? null;
  // One prediction per ordered pair, fixed BEFORE either response is observed.
  const index = {};
  for (const c of candidates) index[c.seq[0] + '/' + c.other] ??= c;
  return index;
}
export function contrastOf(plan, runs) {
  if (!plan) return { verdict: 'unbound', score: 0 };
  const a = runs[0]?.events[plan.j],
    b = runs[1]?.events[plan.j];
  if (!a || !b || a.state !== b.state || a.i !== plan.seq[plan.j] || b.i !== plan.other)
    return { verdict: 'missing', score: 0 };
  const delta = difference(a.effect, b.effect);
  return { ...challenge(plan.delta, delta), delta };
}
export function agrees(expected, actual) {
  if (!expected || !actual) return false;
  if (expected.bits[0] !== actual.bits[0]) return false;
  const same = expected.bits.filter((v, k) => v && actual.bits[k]).length;
  const total = expected.bits.filter(Boolean).length + actual.bits.filter(Boolean).length;
  return !total || 4 * same >= total;
}
export function forced(plan, trial, arm, verdict) {
  if (!plan) return [];
  if (!trial) return plan.seq.slice(0, plan.j + 1);
  if (trial === 1) return [...plan.seq.slice(0, plan.j), plan.other];
  if (
    arm === 'direct' ||
    (arm === 'checked' && verdict === 'supported') ||
    (arm === 'reversed' && verdict === 'opposed')
  )
    return plan.seq;
  if (arm === 'prefix' && verdict === 'supported') return plan.seq.slice(0, plan.j + 1);
  return [];
}
// No calibration. The model is updated exclusively by native actions
// already charged to this arm's own attempts, never by another arm.
export class ColdPolicy {
  constructor(commands) {
    this.commands = commands;
    this.model = new RivalEffects();
    this.memory = [];
  }
  decide(frame, state, legal, path, events, forced) {
    const s = scene(frame);
    const rows = legal.map((i) => {
      const q = this.model.predict(s, i, state, path);
      return { i, q, volume: q?.best.size ?? 0 };
    });
    const seen = this.memory.filter((e) => e.state === state).map((e) => e.i);
    const previous = events.at(-1);
    const persist = previous?.effect?.bits[1] && legal.includes(previous.i) && !seen.includes(previous.i);
    const baseline = persist ? previous.i : choose(rows, 'amplitude', path.length, seen).row.i;
    const i = legal.includes(forced) ? forced : baseline;
    return { s, q: rows.find((r) => r.i === i).q, i, baseline };
  }
  observe(decision, frame, path, e) {
    if (e.effect) this.model.train(decision.s, e.i, scene(frame), e.state, path, decision.q);
    this.memory.push(e);
  }
}
