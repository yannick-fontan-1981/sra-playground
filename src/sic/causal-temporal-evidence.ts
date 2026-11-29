/**
 * P14: bounded causal hypotheses inferred from public, dated returns.
 * The vocabulary is an explicit inductive prior, never an evaluator's world list.
 * A prediction is a conditional claim; a later return alone is an observation.
 */
export type TemporalCommand = { id: string; kind: 'set' | 'wait' | 'inspect' | 'prepare' | 'cross' | 'reset'; duration: number; control?: string; value?: number };
export type CausalFrame = { ref: string; time: number; controllers: Record<string, number>; channels: Record<string, number | null>; prepared: number; status: string; score: number };
export type CausalTask = { controls: string[]; channels: { gate: string; stage: string }; actions: TemporalCommand[]; prepareSteps: number; crossDuration: number };
export type CausalLaw = { kind: 'delay' | 'held' | 'periodic' | 'expiry' | 'queue' | 'stages' | 'next-command'; effectControl?: number; delay?: number; width?: number; period?: number; phase?: number; service?: number[] };
export type CausalState = { time: number; controllers: number[]; prepared: number; gate: number; stage: number; started: number | null; expires: number | null; armed: boolean; opened: boolean; queue: { remaining: number; value: number; control: number }[]; status: string };
export type CausalAlternative = { law: CausalLaw; state: CausalState; id: number };
export type CausalPrediction = { issuedAt: number; validFrom: number; validUntil: number; action: string; values: { time: number; value: number }[]; evidence: string[]; invalidatedBy: string[]; assumptions: string[]; supportingAlternatives: number; purpose?: string };
export const CAUSAL_BOUNDS = Object.freeze({ maximumDelay: 8, maximumPeriod: 12, maximumWidth: 6, maximumService: 6 });
const copy = <T>(value: T): T => structuredClone(value);

/** Same universal vocabulary for every generated family and every opaque renaming. */
export function causalVocabulary(): CausalLaw[] {
  const out: CausalLaw[] = [];
  for (let effectControl = 0; effectControl < 2; effectControl++) {
    for (let delay = 1; delay <= CAUSAL_BOUNDS.maximumDelay; delay++) {
      for (const kind of ['delay', 'held', 'stages'] as const) out.push({ kind, effectControl, delay });
    }
    for (let width = 1; width <= CAUSAL_BOUNDS.maximumWidth; width++) out.push({ kind: 'expiry', effectControl, width });
    out.push({ kind: 'next-command', effectControl });
  }
  for (let period = 2; period <= CAUSAL_BOUNDS.maximumPeriod; period++) {
    for (let width = 1; width <= Math.min(CAUSAL_BOUNDS.maximumWidth, period - 1); width++) {
      for (let phase = 0; phase < period; phase++) out.push({ kind: 'periodic', period, width, phase });
    }
  }
  for (let a = 1; a <= CAUSAL_BOUNDS.maximumService; a++) for (let b = 1; b <= CAUSAL_BOUNDS.maximumService; b++) out.push({ kind: 'queue', service: [a, b] });
  return out;
}

function refresh(law: CausalLaw, state: CausalState) {
  const age = state.started === null ? -1 : state.time - state.started;
  if (law.kind === 'periodic') state.gate = Number((state.time + law.phase!) % law.period! < law.width!);
  if (law.kind === 'delay' || law.kind === 'stages') state.gate = Number(age >= law.delay!);
  if (law.kind === 'held') state.gate = Number(state.controllers[law.effectControl!] === 1 && age >= law.delay!);
  if (law.kind === 'expiry') state.gate = Number(state.expires !== null && state.time < state.expires);
  if (law.kind === 'next-command') state.gate = Number(state.opened);
  state.stage = law.kind === 'stages' && age >= 1 ? (age >= law.delay! - 1 ? 2 : 1) : 0;
}
export function causalInitial(law: CausalLaw): CausalState {
  const state: CausalState = { time: 0, controllers: [0, 0], prepared: 0, gate: 0, stage: 0,
    started: null, expires: null, armed: false, opened: false, queue: [], status: 'RUNNING' };
  refresh(law, state);
  return state;
}

/** Model-side projection. The physical evaluator and its oracle have separate code. */
export function projectCausal(task: CausalTask, alternative: CausalAlternative, command: TemporalCommand) {
  const state = copy(alternative.state), law = alternative.law, start = state.time;
  const index = command.control === undefined ? -1 : task.controls.indexOf(command.control);
  const active = ['set', 'prepare', 'cross'].includes(command.kind);
  if (command.kind === 'reset') {
    state.controllers = [0, 0]; state.started = null; state.expires = null;
    state.armed = false; state.opened = false; state.queue = []; state.gate = 0;
  } else {
    if (law.kind === 'next-command' && state.armed && active) { state.opened = true; state.armed = false; }
    if (command.kind === 'set') {
      if (index < 0 || ![0, 1].includes(command.value!)) throw new Error('Unknown public controller command');
      const rising = state.controllers[index] === 0 && command.value === 1;
      state.controllers[index] = command.value!;
      if (law.kind === 'queue') state.queue.push({ control: index, value: command.value!, remaining: law.service![index]! });
      if (index === law.effectControl) {
        if ((law.kind === 'delay' || law.kind === 'stages') && rising && state.started === null) state.started = start;
        if (law.kind === 'held') {
          if (rising) state.started = start;
          if (command.value === 0) state.started = null;
        }
        if (law.kind === 'expiry' && command.value === 1) state.expires = start + law.width!;
        if (law.kind === 'next-command' && rising && !state.opened) state.armed = true;
      }
    }
  }
  refresh(law, state);
  let failed = command.kind === 'cross' && (state.prepared < task.prepareSteps || state.gate !== 1);
  const values: { time: number; gate: number; stage: number }[] = [];
  const startGate = state.gate;
  for (let n = 0; n < command.duration; n++) {
    state.time++;
    if (law.kind === 'queue' && state.queue.length) {
      const first = state.queue[0]!;
      first.remaining--;
      if (first.remaining === 0) { state.gate = first.value; state.queue.shift(); }
    }
    refresh(law, state);
    if (command.kind === 'cross' && state.gate !== 1) failed = true;
    values.push({ time: state.time, gate: state.gate, stage: state.stage });
  }
  if (command.kind === 'prepare') state.prepared = Math.min(task.prepareSteps, state.prepared + 1);
  if (command.kind === 'cross') state.status = failed ? 'FAILED' : 'CROSSED';
  return { alternative: { ...alternative, state }, values, startGate, safe: !failed };
}

function matches(task: CausalTask, frame: CausalFrame, state: CausalState, value?: { gate: number; stage: number }) {
  const gate = frame.channels[task.channels.gate], stage = frame.channels[task.channels.stage];
  return (gate === null || gate === undefined || gate === (value?.gate ?? state.gate))
    && (stage === null || stage === undefined || stage === (value?.stage ?? state.stage))
    && task.controls.every((id, index) => frame.controllers[id] === state.controllers[index]);
}

/** Replaying after proof removal restores rival hypotheses without changing elapsed time. */
export class CausalTemporalBelief {
  readonly task: CausalTask;
  alternatives: CausalAlternative[];
  evidence: CausalFrame[] = [];
  latest: CausalFrame;
  revisions: { time: number; ref: string; removed: number; reason: string }[] = [];
  constructor(task: CausalTask, initial: CausalFrame) {
    if (task.controls.length !== 2 || task.actions.some(a => !Number.isSafeInteger(a.duration) || a.duration < 1)) throw new Error('Invalid causal interface');
    this.task = copy(task);
    this.latest = copy(initial);
    this.alternatives = causalVocabulary().map((law, id) => ({ law, id, state: causalInitial(law) }))
      .filter(a => matches(task, initial, a.state));
    this.evidence.push(copy(initial));
  }
  consume(action: string, frames: readonly CausalFrame[]) {
    const command = this.task.actions.find(a => a.id === action);
    if (!command || !frames.length || frames.length !== command.duration) throw new Error('Incomplete dated public return');
    if (frames.some((f, i) => f.time !== this.latest.time + i + 1)) throw new Error('Out-of-order public return');
    const before = this.alternatives.length;
    this.alternatives = this.alternatives.flatMap(a => {
      const projected = projectCausal(this.task, a, command);
      if (!frames.every((frame, i) => matches(this.task, frame, projected.alternative.state, projected.values[i]))) return [];
      const last = frames.at(-1)!;
      if (last.prepared !== projected.alternative.state.prepared || last.status !== projected.alternative.state.status) return [];
      return [projected.alternative];
    });
    this.latest = copy(frames.at(-1)!);
    this.evidence.push(...copy(frames));
    if (this.alternatives.length !== before) this.revisions.push({ time: this.latest.time, ref: this.latest.ref,
      removed: before - this.alternatives.length, reason: this.alternatives.length ? 'observed_return_excludes_rivals' : 'all_bounded_hypotheses_refuted' });
  }
  proof(command: TemporalCommand, alternatives = this.alternatives): CausalPrediction | undefined {
    if (!alternatives.length) return;
    const projected = alternatives.map(a => projectCausal(this.task, a, command));
    const values = projected[0]!.values.map((v, i) => ({ time: v.time,
      value: projected.every(p => p.values[i]!.gate === v.gate) ? v.gate : -1 }));
    if (values.some(v => v.value < 0)) return;
    return { issuedAt: this.latest.time, validFrom: this.latest.time + 1, validUntil: this.latest.time + command.duration,
      action: command.id, values, evidence: this.evidence.filter(f => Object.values(f.channels).some(v => v !== null)).map(f => f.ref),
      invalidatedBy: ['different_command', 'controller_change_not_in_projected_command', 'reset', 'contradicting_return', 'validity_end'],
      assumptions: ['finite_causal_vocabulary_v1', 'same_observed_controller_binding', 'declared_command_duration'],
      supportingAlternatives: alternatives.length };
  }
  kinds() { return [...new Set(this.alternatives.map(a => a.law.kind))].sort(); }
  snapshot() {
    return { observed: copy(this.latest), compatible: this.alternatives.length, kinds: this.kinds(),
      revisions: copy(this.revisions), inductiveBounds: CAUSAL_BOUNDS };
  }
}
