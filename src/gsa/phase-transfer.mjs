import { agrees } from './cold-analogy.mjs';
const type = (id) => (id === 6 ? 'point' : id <= 4 ? 'direction' : 'other');
// The first post-preparation state is the anchor. Require two complete
// rounds of both positive and negative labels before retaining a phase.
export function periodic(doses) {
  const states = doses.map((t) => t.state);
  const period = states.indexOf(states[0], 1);
  if (period < 2 || doses.length < 2 * period || new Set(states.slice(0, period)).size !== period)
    return null;
  if (doses.some((t, j) => t.k !== j + 1 || t.state !== states[j % period])) return null;
  const positive = doses.filter((t) => t.pass);
  if (positive.length < 2 || doses.length - positive.length < 2) return null;
  const phase = positive[0].k % period;
  if (doses.some((t) => t.pass !== (t.k % period === phase))) return null;
  return { period, phase, first: positive[0].k };
}
export function phaseRules(sources, fold) {
  const rules = [];
  for (const s of sources) {
    if (s.fold === fold || s.split !== 'development') continue;
    for (const r of s.rows) {
      const rule = periodic(r.doses);
      if (!rule || s.effects[r.b]?.n !== 0 || !r.doses[0].effect?.n) continue;
      rules.push({
        ...rule,
        fold: s.fold,
        primer: type(s.types[r.a]),
        receiver: type(s.types[r.b]),
        trigger: s.effects[r.a],
        awake: r.doses[0].effect,
      });
    }
  }
  return rules;
}
// A command that was inert at the opening has become active in the
// post-intervention state. A return to that same visible state is eligible.
// This identifies an association, not yet a proof of a hidden clock.
export function binding(rules, commands, runs) {
  if (!runs.length || runs.some((r) => r.pass)) return null;
  const events = runs.flatMap((r) => r.events);
  const root = events[0].state,
    initial = events.filter((e) => e.state === root);
  const silent = new Set(initial.filter((e) => e.effect?.n === 0).map((e) => e.i));
  for (const e of initial) if (e.effect?.n) silent.delete(e.i);
  const proposals = [];
  for (const a of initial) {
    if (!a.effect?.n || a.after === root) continue;
    for (const [j, b] of events.entries()) {
      if (b.state !== a.after || !silent.has(b.i) || !b.effect?.n) continue;
      // null is the source-free ablation. An empty library must abstain.
      for (const r of rules ?? [null]) {
        if (r && (r.primer !== type(commands[a.i].id) || r.receiver !== type(commands[b.i].id))) continue;
        if (r && (!agrees(r.trigger, a.effect) || !agrees(r.awake, b.effect))) continue;
        proposals.push({ a: a.i, b: b.i, anchor: a.after, rule: r, strength: b.effect.n, recency: j });
      }
    }
  }
  return proposals.sort((x, y) => y.strength - x.strength || y.recency - x.recency)[0] ?? null;
}
// Decide one gesture at a time. Never assume the source period applies locally.
export function phaseStep(plan, events, arm, limit = 8) {
  if (!plan || events.some((e) => e.i !== plan.a) || events.length >= limit) return null;
  const { a, b, anchor, rule } = plan,
    n = events.length;
  if (n && events[0].after !== anchor) return null;
  if (arm === 'count') return { i: n < rule.first ? a : b, kind: 'count' };
  if (arm === 'immediate') return { i: n ? a : b, kind: 'immediate' };
  const seen = events.map((e) => e.after);
  const period = seen.indexOf(anchor, 1);
  if (period < 0) {
    if (new Set(seen).size !== n || n >= limit - 1) return null;
    return { i: a, kind: 'measure' };
  }
  if (period < 2 || seen.some((x, j) => x !== seen[j % period])) return null;
  // Phase is the fractional position in a completed round.
  const phase = rule ? Math.round((rule.phase * period) / rule.period) % period : 0;
  const target = arm === 'shift' ? (phase + 1) % period : phase;
  const delay = (target - (n % period) + period) % period;
  if (n + delay + 1 > limit) return null;
  return { i: delay ? a : b, kind: delay ? 'advance' : 'release', period, phase: target };
}
