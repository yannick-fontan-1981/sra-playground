/** Observation-only P14 hypotheses. No evaluator, case identifier or wall clock is read here. */
export type TemporalSample = { tick: number; value: number | null; ref: string; reliable: boolean };
export type TemporalPrediction = { value: number; evidence: string[] };
export type TemporalHypothesis = {
  period: number;
  since: number;
  phases: number[];
  evidence: string[];
};

type Witness = { tick: number; value: number; ref: string };
type PeriodState = { period: number; since: number; phases: Witness[][]; boundary: string[] };

/**
 * Keeps the longest suffix compatible with each bounded period. A phase needs three
 * separately dated witnesses; constant suffixes cannot establish an opening cycle.
 * The bound is an explicit inductive capability, not knowledge of a world's period.
 */
export function createTemporalEvidence(options: { maxPeriod?: number; witnesses?: number; minimumSpan?: number } = {}) {
  const maxPeriod = options.maxPeriod ?? 24, witnesses = options.witnesses ?? 3;
  const minimumSpan = options.minimumSpan ?? 0;
  if (!Number.isInteger(maxPeriod) || maxPeriod < 2 || maxPeriod > 128
    || !Number.isInteger(witnesses) || witnesses < 3
    || !Number.isSafeInteger(minimumSpan) || minimumSpan < 0) throw new Error('Invalid temporal inference bound');
  const periods: PeriodState[] = Array.from({ length: maxPeriod - 1 }, (_, index) => ({
    period: index + 2, since: 0, phases: Array.from({ length: index + 2 }, () => []), boundary: [],
  }));
  let latest = -1, accepted: TemporalHypothesis[] | null = null;
  return {
    observe(sample: TemporalSample) {
      if (!Number.isSafeInteger(sample.tick) || sample.tick < 0) throw new Error('Invalid game tick');
      if (!sample.reliable || sample.value === null) return;
      if (sample.tick <= latest) throw new Error('Temporal witnesses must be ordered and unique');
      latest = sample.tick;
      accepted = null;
      for (const state of periods) {
        const residue = sample.tick % state.period, previous = state.phases[residue]!.at(-1);
        if (previous && previous.value !== sample.value) {
          state.since = Math.max(state.since, previous.tick + 1);
          state.boundary = [previous.ref, sample.ref];
          for (let index = 0; index < state.period; index++) {
            state.phases[index] = state.phases[index]!.filter(item => item.tick >= state.since);
          }
        }
        const phase = state.phases[residue]!;
        phase.push({ tick: sample.tick, value: sample.value, ref: sample.ref });
        if (phase.length > witnesses) phase.shift();
      }
    },
    hypotheses(): TemporalHypothesis[] {
      if (accepted) return accepted;
      accepted = [];
      for (const state of periods) {
        if (latest - state.since < minimumSpan) continue;
        if (state.phases.some(phase => phase.length < witnesses)) continue;
        const phases = state.phases.map(phase => phase.at(-1)!.value);
        if (phases.every(value => value === phases[0])) continue;
        // Old measurements of an unseen phase are not fresh support for its reuse.
        if (state.phases.some(phase => latest - phase.at(-1)!.tick >= 2 * state.period)) continue;
        accepted.push({ period: state.period, since: state.since, phases,
          evidence: [...new Set([...state.boundary, ...state.phases.flatMap(phase => phase.map(item => item.ref))])] });
      }
      return accepted;
    },
    predict(tick: number): TemporalPrediction | undefined {
      const alternatives = this.hypotheses();
      if (!alternatives.length) return;
      const values = alternatives.map(model => model.phases[tick % model.period]!);
      if (values.some(value => value !== values[0])) return;
      return { value: values[0]!, evidence: [...new Set(alternatives.flatMap(model => model.evidence))] };
    },
  };
}

type PeriodicWindowModel = { periods: readonly number[]; predict(tick: number): TemporalPrediction | undefined };
type WindowRoute = { duration: number; gates: readonly PeriodicWindowModel[] };

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Prove that passive actions cannot align any outgoing window in the current periodic regime. */
export function periodicAccessObstruction(tick: number, passiveDurations: readonly number[],
  routes: readonly WindowRoute[], phaseLimit = 512): { period: number; evidence: string[] } | undefined {
  const positive = (value: number) => Number.isSafeInteger(value) && value > 0;
  if (!Number.isSafeInteger(tick) || tick < 0 || !positive(phaseLimit) || !routes.length
    || routes.some(route => !route.gates.length || !positive(route.duration))
    || passiveDurations.some(duration => !positive(duration))) return;
  let period = 1;
  for (const route of routes) for (const gate of route.gates) {
    if (!gate.periods.length) return;
    for (const p of gate.periods) {
      if (!positive(p)) return;
      period *= p / gcd(period, p);
      if (period > phaseLimit) return;
    }
  }
  const queue = [0], visited = new Set(queue), evidence = new Set<string>();
  for (const offset of queue) {
    for (const route of routes) {
      let closed: TemporalPrediction | undefined;
      for (let dt = 1; dt <= route.duration && !closed; dt++) {
        for (const gate of route.gates) {
          const prediction = gate.predict(tick + offset + dt);
          if (prediction?.value === 0 && prediction.evidence.length) { closed = prediction; break; }
        }
      }
      if (!closed) return;
      for (const ref of closed.evidence) evidence.add(ref);
    }
    for (const duration of passiveDurations) {
      const next = (offset + duration) % period;
      if (!visited.has(next)) { visited.add(next); queue.push(next); }
    }
  }
  return { period, evidence: [...evidence] };
}

export type DelayedResponse = { delay: number; width: number; evidence: string[] };

/** A complete reliable command-relative 0→1→0 return establishes a bounded pulse. */
export function inferDelayedResponse(samples: readonly TemporalSample[], start: number): DelayedResponse | undefined {
  const reliable = samples.filter(sample => sample.reliable && sample.value !== null && sample.tick >= start);
  const opening = reliable.find(sample => sample.value === 1);
  if (!opening || opening.tick <= start) return;
  const closing = reliable.find(sample => sample.tick > opening.tick && sample.value === 0);
  if (!closing) return;
  const byTick = new Map(reliable.map(sample => [sample.tick, sample]));
  const evidence: string[] = [];
  for (let tick = start; tick <= closing.tick; tick++) {
    const sample = byTick.get(tick);
    if (!sample || sample.value !== (tick >= opening.tick && tick < closing.tick ? 1 : 0)) return;
    evidence.push(sample.ref);
  }
  return { delay: opening.tick - start, width: closing.tick - opening.tick, evidence };
}

export type ControllerPose = Readonly<Record<string, boolean | null>>;
export type ControlledPhaseSample = TemporalSample & { controllers: ControllerPose };
export type ControlledPulse = DelayedResponse & {
  controller: string;
  before: ControllerPose;
  held: ControllerPose;
};

function sameControllers(left: ControllerPose, right: ControllerPose) {
  return Object.keys(left).length === Object.keys(right).length
    && Object.entries(left).every(([id, value]) => typeof value === 'boolean'
      && Object.hasOwn(right, id) && right[id] === value);
}

function phaseSamples(samples: readonly ControlledPhaseSample[]) {
  const first = samples[0];
  return !!first && new Set(samples.map(sample => sample.ref)).size === samples.length
    && samples.every((sample, index) => Number.isSafeInteger(sample.tick) && sample.tick >= 0
      && sample.tick === first.tick + index && sample.reliable && sample.ref.length > 0
      && (sample.value === 0 || sample.value === 1));
}

/** An isolated transition must repeat, with a matched wait-only control at each start tick. */
export function inferControlledPulse(trials: readonly (readonly ControlledPhaseSample[])[],
  controller: string, before: ControllerPose): ControlledPulse | undefined {
  const value = before[controller];
  if (Object.keys(before).length < 2 || typeof value !== 'boolean' || !Object.hasOwn(before, controller)) return;
  const held = { ...before, [controller]: !value };
  const trialsForEdge = trials.filter(samples => samples.length >= 2 && sameControllers(before, samples[0]!.controllers));
  const pulses = [];
  for (const samples of trialsForEdge) {
    if (!sameControllers(held, samples[1]!.controllers)) continue;
    if (samples.slice(2).some(sample => !sameControllers(held, sample.controllers))) continue;
    if (!phaseSamples(samples) || samples[0]!.value !== 0) return;
    const response = inferDelayedResponse(samples, samples[1]!.tick);
    if (!response || samples.slice(1).some(sample => sample.value !== Number(sample.tick >= samples[1]!.tick + response.delay
      && sample.tick < samples[1]!.tick + response.delay + response.width))) return;
    pulses.push({ samples, response });
  }
  const nominal = pulses[0]?.response;
  if (!nominal || new Set(pulses.map(pulse => pulse.samples[0]!.tick)).size < 2
    || pulses.some(({ response }) => response.delay !== nominal.delay || response.width !== nominal.width)) return;
  const refs: string[] = [];
  const checkedStarts = new Set<number>();
  for (const { samples } of pulses) {
    const start = samples[0]!.tick;
    const close = samples[1]!.tick + nominal.delay + nominal.width;
    refs.push(...samples.filter(sample => sample.tick <= close).map(sample => sample.ref));
    if (checkedStarts.has(start)) continue;
    const controls = trialsForEdge.filter(control => control[0]!.tick === start
      && control.at(-1)!.tick >= close && phaseSamples(control) && control.every(sample => sameControllers(before, sample.controllers)));
    if (!controls.length || controls.some(control => control.some(sample => sample.tick <= close && sample.value !== 0))) return;
    refs.push(...controls[0]!.filter(sample => sample.tick <= close).map(sample => sample.ref));
    checkedStarts.add(start);
  }
  if (new Set(refs).size !== refs.length) return;
  return { controller, before: { ...before }, held, delay: nominal.delay, width: nominal.width, evidence: refs };
}

/** Bind forecasts to the current executed transition and every public return since it. */
export function bindControlledPulse(law: ControlledPulse, samples: readonly ControlledPhaseSample[]) {
  const before = samples[0], activation = samples[1], current = samples.at(-1);
  const control = law.before[law.controller];
  if (!before || !activation || !current || !phaseSamples(samples) || before.value !== 0
    || typeof control !== 'boolean' || !Object.hasOwn(law.before, law.controller)
    || !sameControllers(law.held, { ...law.before, [law.controller]: !control })
    || !sameControllers(law.before, before.controllers) || !law.evidence.length
    || !Number.isSafeInteger(law.delay) || !Number.isSafeInteger(law.width) || law.delay < 1 || law.width < 1) return;
  const opens = activation.tick + law.delay, closes = opens + law.width;
  const inside = (tick: number) => tick >= opens && tick < closes;
  if (current.tick >= closes || samples.slice(1).some(sample =>
    !sameControllers(law.held, sample.controllers) || sample.value !== Number(inside(sample.tick)))) return;
  const evidence = [...new Set([...law.evidence, ...samples.map(sample => sample.ref)])];
  return { opens, closes, current, predict(tick: number): TemporalPrediction {
    return { value: Number(inside(tick)), evidence };
  } };
}
