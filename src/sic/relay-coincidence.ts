import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { expectationFor } from './expected-coherences.ts';
import type { RelayModel, RelayState, RelayStep } from './observed-relay-plan.ts';
import { accessibleCells, relaySuffix } from './relay-requirements.ts';
import { explainHandover, handoverObserved } from './inner-voice-passage.ts';
import { motionVariant } from './visible-motion-experiments.ts';
import { compareExperiments, reviseModels, type Prospect } from './inner-voice-experiment-choice.ts';
import { inferControlTable, type ControlReading } from './inner-voice-control-table.ts';
import type { bindMarkedMotion, VisibleSignal } from './visible-shared-mark.ts';

type Binding = NonNullable<ReturnType<typeof bindMarkedMotion>>;
type Operator = Binding['operator'];
type Options = { width: number; nodes: number; rank: (s: RelayState) => number };
const limits: Options = { width: 4096, nodes: 40000, rank: () => 0 };
const readings = (s: RelayState, mark: VisibleSignal) =>
  mark.sites.map((c) => s.actors.includes(c) || s.loads.includes(c));
const full = (s: RelayState, mark: VisibleSignal) => mark.sites.every((c) => s.loads.includes(c));
const domain = ['joint', 'unchanged'];

export function signalModel(base: RelayModel, operator: Operator, active: number) {
  const m = motionVariant(base, operator.roles);
  return {
    ...m,
    activeActor: active,
    controls: operator.roles.map(() => operator.directions.map(({ axis, action }) => ({ axis, action }))),
    exchanges: m.exchanges!.map((e) => e && { ...e, bent: 'hypothesis' }),
  };
}

export type JointSignal = {
  source: string;
  rules: Coherence[];
  signal: VisibleSignal;
  operator: Operator;
  questions: Binding['questions'];
  choices: ReturnType<typeof compareExperiments>;
  tests: Prospect[];
  observations: ControlReading[];
  replacements: {
    actor: number;
    site: number;
    from: number;
    receipt?: { before: string; after: string; active: boolean; maintained: boolean };
  }[];
  remainingTables: number;
  crossings: { actor: number; ref: string }[];
  revision?: ReturnType<typeof reviseModels>;
  changed?: string;
  held?: string;
  transferred?: string;
};

// The observer can see a pattern change. It cannot infer the complete truth
// table from seeing just the original and the jointly occupied configuration.
export async function planCoincidence(
  input: Binding,
  signal: VisibleSignal,
  source: string,
  remaining: number,
  host?: NativeExecution,
) {
  const { base, state, operator, active } = input;
  const initial = readings(state, signal);
  if (
    signal.sites.length !== 2 ||
    new Set(signal.sites).size !== 2 ||
    !initial.some(Boolean) ||
    initial.every(Boolean) ||
    !source ||
    state.loads.length < signal.sites.length ||
    signal.sites.some((n) => !base.floor.has(n)) ||
    base.floor.has(signal.output) ||
    base.water.has(signal.output) ||
    !Number.isSafeInteger(remaining) ||
    remaining < 1
  )
    return;
  const outcome = 'pattern/' + signal.output;
  const [a, b] = signal.sites.map((c) => 'contact/' + c);
  const joint = expectationFor(
    'C23',
    source,
    ['condition', outcome, a!],
    ['condition', outcome, b!],
    ['variable', a!],
    ['variable', b!],
  );
  if (!joint) return;
  const m = signalModel(base, operator, active);
  const possible = await relaySuffix(
    m,
    state,
    remaining,
    { ...limits, goal: (z) => full(z, signal), permits: (t) => !t.after.supports.length },
    host,
  );
  if (possible?.status !== 'witness' || !possible.path.length) return;
  const route = possible.path.map((t) => t.command),
    at = route.findIndex((t) => readings(t.after, signal).every(Boolean));
  if (at < 0) return;
  const cost = possible.path.slice(0, at + 1).reduce((n, t) => n + t.cost, 0);
  const test = 'together/' + signal.sites.join();
  const contrast = expectationFor(
    'C13',
    source,
    ['prévoit', domain[0]!, test, 'changed'],
    ['prévoit', domain[1]!, test, 'stable'],
    ['disponible', test],
  );
  if (!contrast) return;
  // A release tests whether a mark changes, but both current hypotheses
  // expect the starting image. Retain it as a priced alternative.
  const tests: Prospect[] = [{ id: test, cost, tests: [{ at: cost, yes: [domain[0]!], no: [domain[1]!] }] }];
  const undo = await relaySuffix(
    m,
    state,
    remaining,
    {
      ...limits,
      goal: (z) => !readings(z, signal).some(Boolean),
      permits: (t) => !readings(t.after, signal).every(Boolean) && !t.after.supports.length,
    },
    host,
  );
  if (host?.signal?.aborted) return;
  if (undo?.status === 'witness' && undo.cost)
    tests.push({ id: 'release', cost: undo.cost, tests: [{ at: undo.cost, yes: [], no: [...domain] }] });
  const choices = compareExperiments(domain, tests);
  if (choices.selected !== test) return;
  const questions = [...input.questions, joint, contrast];
  // A joint activation can also be achieved by two independent pushes.
  // Only a genuine exchange binds the substitution question to both ends.
  const replacements = route.flatMap((t) => explainHandover(source, signal.sites, t) ?? []);
  const observations = [{ inputs: initial, output: false, ref: source }];
  const reason: JointSignal = {
    source,
    signal,
    operator,
    questions,
    tests,
    choices,
    observations,
    crossings: [],
    replacements,
    remainingTables: inferControlTable(initial.length, observations).remaining,
    rules: [
      ...new Set<Coherence>([
        'C24',
        ...questions.map((q) => q.id as Coherence),
        ...(replacements.length ? ['C19' as const] : []),
      ]),
    ],
  };
  return { reason, route };
}

// A gap in the observations never counts as confirmation. When an actor
// is covering the output itself, retain the last verified image privately.
export function readSignal(mark: VisibleSignal, pixels: readonly number[] | undefined) {
  if (!pixels || pixels.length !== mark.initial.length) return null;
  if (pixels.every((p, i) => p === mark.initial[i])) return false;
  const mid = (pixels.length - 1) / 2;
  if (pixels.every((p, i) => p === (i === mid ? mark.accent : mark.rim))) return true;
  return null;
}
export function signalAgrees(j: JointSignal, s: RelayState, pixels: readonly number[] | undefined) {
  if (s.actors.includes(j.signal.output)) return !!j.held && full(s, j.signal);
  return readSignal(j.signal, pixels) === readings(s, j.signal).every(Boolean);
}
export function receiveSignal(
  j: JointSignal,
  step: RelayStep,
  pixels: readonly number[] | undefined,
  before: string,
  after: string,
  actual?: RelayState,
) {
  const { signal } = j,
    z = step.after;
  if (
    !before ||
    !after ||
    before === after ||
    j.observations.some((r) => r.ref === after) ||
    j.crossings.some((c) => c.ref === after) ||
    j.replacements.some((r) => r.receipt?.after === after)
  )
    return false;
  if (j.held && !full(z, signal)) return false;
  const covered = z.actors.indexOf(signal.output);
  if (covered >= 0) {
    if (!j.held) return false;
    if (step.before.actors[covered] !== signal.output) j.crossings.push({ actor: covered, ref: after });
    return true;
  }
  const output = readSignal(signal, pixels),
    inputs = readings(z, signal);
  if (inputs.every(Boolean) && !j.changed) {
    const test = j.tests.find((t) => t.id === j.choices.selected)?.tests[0];
    if (!test) return false;
    j.revision = reviseModels(domain, test, before, after, output);
    if (!j.revision.measured || !j.revision.remaining.includes(domain[0]!)) return false;
    j.changed = after;
  }
  if (output === null || output !== inputs.every(Boolean)) return false;
  const last = j.observations.at(-1);
  const changes = j.replacements.filter(
    (r) =>
      !r.receipt &&
      step.before.actors[r.actor] === r.site &&
      step.before.loads.includes(r.from) &&
      z.loads.includes(r.site) &&
      z.actors[r.actor] === r.from,
  );
  if (changes.length) {
    if (
      !actual ||
      !handoverObserved(changes, actual) ||
      !last ||
      readings(actual, signal).some((value, i) => value !== inputs[i])
    )
      return false;
    for (const change of changes)
      change.receipt = { before, after, active: output, maintained: last.output === true && output };
  }
  const replacement = !j.held && full(z, signal);
  if (last?.inputs.join() !== inputs.join() || replacement || step.projected.length) {
    const sample = { inputs, output, ref: after };
    const table = inferControlTable(inputs.length, [...j.observations, sample]);
    if (table.status === 'inconsistent') return false;
    j.observations.push(sample);
    j.remainingTables = table.remaining;
  }
  if (replacement && j.changed) j.held = after;
  if (step.projected.length && j.held) j.transferred = after;
  return true;
}

// After the transfer of responsibility, the changed image licenses an
// attempt to cross. Preserve all the known holders during projection.
export async function continueSignal(
  j: JointSignal,
  base: RelayModel,
  s: RelayState,
  active: number,
  source: string,
  remaining: number,
  host?: NativeExecution,
) {
  const { signal } = j;
  if (!source || !j.changed || !j.held || !full(s, signal) || !j.revision?.measured || remaining < 1) return;
  if (
    j.replacements.some((r) => !r.receipt || !s.loads.includes(r.site)) ||
    !j.observations.some((t) => t.ref === j.changed && t.output && t.inputs.every(Boolean)) ||
    !j.observations.some((t) => t.ref === j.held && t.output && t.inputs.every(Boolean))
  )
    return;
  const model = signalModel(base, j.operator, active);
  const floor = new Set([...model.floor, signal.output]);
  const goals = model.goals;
  const room = accessibleCells(goals[0]!, floor, new Set(), []).reached;
  if (!goals.length || !goals.every((g) => room.has(g))) return;
  const outside = s.actors.some((n) => !room.has(n));
  const need = 'same-region/' + signal.output;
  const question = outside
    ? expectationFor(
        'C28',
        source,
        ['requiert', 'cross', need],
        ['manque', need],
        ['produit', 'transfer', need],
      )
    : expectationFor('C14', source, ...goals.map((g) => ['critère', 'occupation', String(g)]));
  if (!question || (outside && (j.transferred || !s.reflectors.length || !j.operator.trigger))) return;
  const m = {
    ...model,
    floor,
    trigger: outside ? j.operator.trigger : '',
    controls: model.controls.map((ds, i) => (outside && room.has(s.actors[i]!) ? [] : ds)),
    gates: signal.sites.map((control) => ({ cell: signal.output, control, closedWhenPressed: false })),
  };
  const result = await relaySuffix(
    m,
    s,
    remaining,
    {
      ...limits,
      goal: (z) => (outside ? z.actors.every((c) => room.has(c)) : goals.every((g) => z.actors.includes(g))),
      permits: (t) => full(t.after, signal) && !t.after.supports.length,
    },
    host,
  );
  if (result?.status !== 'witness' || !result.path.length) return;
  const route = result.path.map((t) => t.command);
  if (outside && !route.some((t) => t.projected.length)) return;
  return { route, question };
}
