import { diff, moves } from './observable-properties.mjs';
import { advance } from './event-accumulation.mjs';
const stationary = [0, 0];
export const selected = (filter, e) =>
  filter === 'all' ||
  (filter === 'impulse' && !e.point) ||
  (filter === 'point' && e.point) ||
  (filter === 'common' && !!e.common);
export function update(state, e, spec) {
  if (e.reset) return { phase: 'reset', values: [] };
  if (!selected(spec.filter, e)) return { ...state, phase: state.values.length ? 'hold' : 'idle' };
  const v = spec.filter === 'common' ? e.common : e.v;
  // Unknown identity cannot be repaired by silently skipping a step.
  if (!v || state.missing) return { ...state, phase: 'suspend', missing: true };
  return { phase: state.values.length ? 'change' : 'open', values: [...state.values, v] };
}
export function forecastWindow(spec, events) {
  const state = events.slice(-spec.span).reduce((s, e) => update(s, e, spec), { phase: 'idle', values: [] });
  if (state.missing) return null;
  const v = state.values;
  const a =
    spec.mode === 'first'
      ? v.slice(0, 1)
      : spec.mode === 'last'
        ? v.slice(-1)
        : spec.mode === 'constant'
          ? []
          : v;
  return advance(
    {
      transition: spec.mode === 'inverse' ? ['minus', 'response', 'drift'] : ['plus', 'response', 'drift'],
      intercept: spec.offset,
    },
    a,
  );
}
// Learn the local translation as the mode of residuals, retaining ties.
// The judge supplies only histories and observed effects to the learner.
export function windows(samples, maxSpan = 32) {
  const results = [];
  for (const filter of ['all', 'impulse', 'point', 'common'])
    for (const mode of ['sum', 'constant', 'first', 'last', 'inverse'])
      for (let span = 1; span <= maxSpan; span++) {
        const spec = { filter, mode, span, offset: stationary };
        const offsets = new Map();
        let valid = 0;
        for (const { events, actual } of samples) {
          const v = forecastWindow(spec, events);
          if (!v || !actual) continue;
          const offset = diff(actual, v);
          valid++;
          offsets.set(offset.join(), 1 + (offsets.get(offset.join()) ?? 0));
        }
        const correct = Math.max(0, ...offsets.values());
        for (const [k, n] of offsets)
          if (n === correct) results.push({ ...spec, offset: k.split(',').map(Number), correct, valid });
      }
  return results.sort((a, b) => b.correct - a.correct || b.valid - a.valid || b.span - a.span);
}
// A continuation is described by equality of local roles, not absolute
// controls or positions. Only compare scenes observed before the decision.
export function returnEstimate(examples, past, plan) {
  const describe = (p) => [
    p.filter((c) => !c.data).length,
    new Set(p.filter((c) => !c.data).map((c) => c.id)).size,
    p.filter((c, i) => i && p[i - 1].id === c.id).length,
    p.filter((c, i) => i && !!p[i - 1].data !== !!c.data).length,
  ];
  const key = describe(plan);
  let weight = 0,
    hits = 0;
  for (const ex of examples) {
    const k = describe(ex.commands.slice(-plan.length));
    const distance = key.reduce((a, v, i) => a + Math.abs(v - k[i]), 0);
    const same = past && ex.events.at(-plan.length - 1)?.scene === past;
    const w = (same ? 4 : 1) / (1 + distance) ** 2;
    weight += w;
    hits += w * Number(ex.same);
  }
  return (1 + hits) / (2 + weight);
}
export function participation(examples, command, prev) {
  let yes = 1,
    total = 2;
  for (const e of examples)
    for (const [i, c] of e.commands.entries()) {
      if (!!c.data !== !!command.data || !e.events[i]) continue;
      const w = prev && prev === e.events[i - 1]?.scene ? 4 : 1;
      yes += w * Number(!!moves(e.events[i].v));
      total += w;
    }
  return yes / total;
}
export function rebase(spec, history, y) {
  const v = forecastWindow({ ...spec, offset: stationary }, history);
  return v && y ? { ...spec, offset: diff(y, v) } : null;
}

// Infer how public discontinuities affect the latent value. Do not resume
// through a missing event unless subsequent evidence explicitly resets it.
export function lifecycle(spec, events, rule) {
  let state = { phase: 'idle', values: [] };
  for (const e of events) {
    const trigger = rule.key && e[rule.key] === true;
    if (trigger && rule.effect === 'clear') state = update(state, { reset: true }, spec);
    if (trigger && rule.effect === 'skip') continue;
    state = update(state, e, spec);
  }
  return state.missing
    ? null
    : forecastWindow(
        spec,
        state.values.map((v) => ({ v, point: spec.filter === 'point', common: v })),
      );
}
export function learnLifecycle(spec, samples, keys) {
  const rules = [
    { key: null, effect: 'keep' },
    ...keys.flatMap((key) => ['clear', 'skip'].map((effect) => ({ key, effect }))),
  ];
  return rules
    .map((rule) => ({
      ...rule,
      hits: samples.filter(({ events, actual }) => {
        const v = lifecycle(spec, events, rule);
        return v && actual && v.every((z, i) => z === actual[i]);
      }).length,
    }))
    .sort((a, b) => b.hits - a.hits);
}

// Pause the temporal window on a repeated public scene. Missing comparisons
// are not equivalent to equality. Preserve the first observed transition.
export function eventClock(spec, events) {
  return forecastWindow(
    spec,
    events.filter((e, i) => !i || e.scene == null || e.scene !== events[i - 1].scene),
  );
}
