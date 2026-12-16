import { canonical, immutableJson } from '../../logos-engine/canonical.ts';
import { periodicHistories } from '../inner-voice-histories.ts';
import { bind, fields, type Fields } from './terms.ts';
import { contingentPlan } from './contingent.ts';
import { forecastAlternatives, reviewAlternatives } from './alternatives.ts';

export type Event = {
  source: string;
  after: string;
  scope: string;
  input: string;
  features: Fields;
  pulse: boolean | null;
};
export type EventClock = {
  when: Fields;
  cycle: readonly boolean[];
  phase: number;
};
type Fit = { scope: string; source: string; evidence: readonly string[]; models: readonly EventClock[] };
type Control = { input: string; features: Fields };

function ticks(when: Fields, features: Fields) {
  if (!Object.keys(when).length) return true;
  if (!Object.keys(when).every((k) => Object.hasOwn(features, k))) return;
  return !!bind(when, features);
}

// A pulse is an event, not a persistent level. Missing readings advance
// the putative clock but cannot act as a witness. Every positive reading
// must satisfy the clock guard, so only columns common to positives need
// enumeration. Keep competing explanations, including a global clock.
export function inferClocks(history: readonly Event[], maximum = 12): Fit | undefined {
  if (
    history.length < 4 ||
    history.length > 256 ||
    !Number.isSafeInteger(maximum) ||
    maximum < 2 ||
    maximum > 32
  )
    return;
  const { scope, source } = history[0]!;
  if (!scope || !source) return;
  const witnesses = new Map<string, boolean>();
  const refs = new Set([source]);
  const inputs: Fields[] = [];
  let cursor = source,
    needsMemory = false;
  const columns = Object.keys(history[0]!.features).sort();
  if (columns.length > 12) return;
  for (const e of history) {
    if (
      e.source !== cursor ||
      e.scope !== scope ||
      !e.input ||
      !e.after ||
      refs.has(e.after) ||
      (e.pulse !== null && typeof e.pulse !== 'boolean')
    )
      return;
    refs.add(e.after);
    cursor = e.after;
    const x = fields(e.features);
    if (Object.keys(x).length !== columns.length || !columns.every((k) => Object.hasOwn(x, k))) return;
    inputs.push(x);
    if (e.pulse === null) continue;
    const k = canonical(x);
    if (witnesses.has(k) && witnesses.get(k) !== e.pulse) needsMemory = true;
    witnesses.set(k, e.pulse);
  }
  // Do not add latent state if the visible signature suffices on this prefix.
  if (!needsMemory) return;
  const positive = inputs.filter((_, i) => history[i]!.pulse === true);
  const stable = columns.filter((k) => positive.every((x) => x[k] === positive[0]![k]));
  const guards: Fields[] = [{}];
  for (const [i, k] of stable.entries()) {
    guards.push({ [k]: positive[0]![k]! });
    for (const j of stable.slice(0, i)) guards.push({ [j]: positive[0]![j]!, [k]: positive[0]![k]! });
  }
  const models: EventClock[] = [];
  const tested = new Map<string, Set<string>>();
  for (const when of guards) {
    const mask = inputs.map((x) => ticks(when, x));
    const samples = history.filter((_, i) => mask[i]).map((e) => e.pulse);
    if (Object.keys(when).length && history.filter((e, i) => !mask[i] && e.pulse === false).length < 2)
      continue;
    // Drop a conjunction only if one of its own factors has identical
    // support. Equal support between unrelated properties is not identity.
    const key = mask.map(Number).join('');
    const names = Object.keys(when);
    const simpler = tested.get(key) ?? new Set<string>();
    if (names.length === 2 && names.some((k) => simpler.has(k))) continue;
    if (names.length === 1) simpler.add(names[0]!);
    tested.set(key, simpler);
    for (const cycle of periodicHistories(samples, maximum)) {
      models.push({ when, cycle, phase: samples.length % cycle.length });
      if (models.length > 32) return;
    }
  }
  return immutableJson({ scope, source: cursor, evidence: [...refs], models });
}

function transition(clock: EventClock, phase: number, enabled: boolean | undefined) {
  if (enabled === undefined) return;
  return {
    pulse: enabled ? clock.cycle[phase]! : false,
    phase: enabled ? (phase + 1) % clock.cycle.length : phase,
  };
}

export function advanceClock(clock: EventClock, features: Fields) {
  return transition(clock, clock.phase, ticks(clock.when, features));
}

const names = (fit: Fit) => fit.models.map((_, i) => String(i));
const report = (pulse: boolean) => (pulse ? 'pulse' : 'quiet');
export function predictPulse(fit: Fit, control: Control) {
  return forecastAlternatives(
    { source: fit.source, subject: fit.scope, input: control.input },
    names(fit),
    (id) => {
      const e = advanceClock(fit.models[Number(id)]!, control.features);
      return e ? report(e.pulse) : null;
    },
  );
}

// Advance each compatible clock on one dated, real receipt. A contradiction
// of every model explicitly asks the caller to fit the extended history.
export function observePulse(fit: Fit, control: Control, event: Event) {
  if (
    fit.evidence.includes(event.after) ||
    event.input !== control.input ||
    (event.pulse !== null && typeof event.pulse !== 'boolean') ||
    canonical(control.features) !== canonical(event.features)
  )
    return;
  const plan = predictPulse(fit, control);
  if (!plan || plan.unknown.length) return;
  const review = reviewAlternatives(plan, {
    source: event.source,
    subject: event.scope,
    input: control.input,
    after: event.after,
    value: event.pulse === null ? null : report(event.pulse),
  });
  if (!review) return;
  if (review.outside) return { status: 'refit' } as const;
  const models = fit.models.flatMap((m, i) =>
    review.refuted.includes(String(i)) ? [] : [{ ...m, phase: advanceClock(m, event.features)!.phase }],
  );
  if (fit.evidence.length >= 257) return;
  return {
    status: 'updated',
    fit: immutableJson({ ...fit, models, source: event.after, evidence: [...fit.evidence, event.after] }),
  } as const;
}

// Hidden phases are simulated separately under each live law. They are not
// extra measurements. The public reading is only pulse / quiet.
export function planPulse(
  fit: Fit,
  controls: readonly Control[],
  goal: 'identify' | 'pulse',
  remaining: number,
) {
  if (
    !controls.length ||
    controls.length > 32 ||
    controls.some((c) => !c.input) ||
    new Set(controls.map((c) => c.input)).size !== controls.length
  )
    return;
  // Equal tick signatures induce the same transition at *every* phase.
  // Removing the duplicate edges is valid even for a multi-step test.
  const byName = new Map<string, (boolean | undefined)[]>();
  const seen = new Set<string>();
  for (const c of controls) {
    const mask = fit.models.map((m) => ticks(m.when, c.features));
    const signature = JSON.stringify(mask);
    if (seen.has(signature) || !mask.some(Boolean)) continue;
    seen.add(signature);
    byName.set(c.input, mask);
  }
  return contingentPlan({
    source: fit.source,
    subject: fit.scope,
    models: names(fit),
    remaining,
    limit: 8192,
    start: { phases: fit.models.map((m) => m.phase), pulse: false },
    key: (s) => canonical(s),
    available: () => [...byName.keys()],
    achieved: (s, live) => (goal === 'identify' ? live.length === 1 : s.pulse),
    project: (s, id, input) => {
      const mask = byName.get(input)!;
      const index = Number(id);
      const next = fit.models.map((clock, i) => transition(clock, s.phases[i]!, mask[i]));
      const measured = next[index];
      if (!measured) return;
      return {
        value: report(measured.pulse),
        state: {
          phases: next.map((step, i) => step?.phase ?? s.phases[i]!),
          pulse: measured.pulse,
        },
      };
    },
  });
}
