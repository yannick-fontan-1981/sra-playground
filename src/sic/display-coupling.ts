import { displayCouplingChoice, cascadeChoice } from './choice-visual-rationales.ts';
import { displayCascadeDetailRationale, displaySpacingDetailRationale, type DisplayCascadePreviousChoice } from './choice-display-coupling-rationale.ts';
import { displayRecallRationale } from './choice-recalled-rationales.ts';
import { framedRows, value } from '../logos-engine/v6-coupled-displays.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { chooseCascade, measureLogicCascade, readCascade, type Cascade, type CascadeChoice, type CascadeReading } from './logic-cascade.ts';
import type { ReasoningMode } from './reasoning-mode.ts';
import { observedCompletionFrame, observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';
import { countChangesInside } from './workspace-click.ts';

export const displayCouplingId = 'sic_display_coupling';
export const displayCouplingStrategies = {
  P05: navigationPrimitives.P05,
  test_aligned_switch: 'Test a marked control near a distinct indicator',
  vary_coupled_switches: 'Compare another control after the indicator row changes',
  recheck_scored_switch_spacing: 'Recheck the control spacing that previously aligned the indicators',
} as const;
const graph = compileStrategyGraph({ id: 'relate_switches_to_indicators', version: 1, order: 'FALLBACK',
  priorities: ['recheck_scored_switch_spacing', 'vary_coupled_switches', 'test_aligned_switch'],
  strategies: {
    test_aligned_switch: [{ fact: 'untested', expected: true, label: 'A control is horizontally near a minority value in a separate indicator row' }],
    vary_coupled_switches: [{ fact: 'coupled', expected: true, label: 'An earlier click changed its own control and the separate indicators' }],
    recheck_scored_switch_spacing: [{ fact: 'canRecheck', expected: true, label: 'The switch and indicator rows were relocated and the verified spacing suggests an untested setting' }],
  },
}, ['untested', 'coupled', 'canRecheck']);
type ScoredSpacing = { epoch: number; score: number; control: [number, number]; receiver: [number, number];
  receiverSide: number; period: number; offset: number; mirrorOffset?: number; fromRight: boolean; evidence: string[] };
type State = { epoch: number; controls: NativeBox[]; receivers: NativeBox[]; initial: number; attempts: string[]; inert: number[];
  visited: string[]; coupled: boolean; count: number; stopped: boolean; evidence: string[];
  firstCoupled?: number; spacing?: ScoredSpacing | null; reversedSpacing?: true };
type SpacingProposal = NativeProposal & { cascade?: undefined; local: State; index: number; controls: number[]; receivers: number[]; attempt: string; needId: string;
  sicSituationCard: Record<string, unknown> & { strategy: keyof typeof displayCouplingStrategies } };
type CascadeState = { epoch: number; layout: Cascade; samples: CascadeReading[]; sampleRefs?: string[]; refs: string[]; blocked: string[]; inconsistent?: true;
  previousChoice?: DisplayCascadePreviousChoice | null };
type Proposal = SpacingProposal | (NativeProposal & { needId: string; cascade: { local: CascadeState; current: CascadeReading; choice: CascadeChoice } });

function signalLocations(points: readonly NativePoint[]): string {
  const named = points.slice(0, 2).map(point => boardPixelLocation(...point)).join(' and ');
  return points.length > 2 ? `${named} and ${points.length - 2} more` : named;
}

function describeCascadeReturn(layout: Cascade, current: CascadeReading, returned: CascadeReading): string {
  const components = layout.gates.flatMap((gate, index) => returned.active[index] !== current.active[index] ? [gate.cell] : []);
  const inputs = layout.gates.flatMap((gate, index) => gate.ports.filter((_, port) => returned.ports[index]![port] !== current.ports[index]![port]));
  const intermediate = components.length ? `${components.length === 1 ? 'An intermediate component' : 'Intermediate components'} changed state at ${signalLocations(components)}.`
    : inputs.length ? `${inputs.length === 1 ? 'A signal input' : 'Signal inputs'} changed color at ${signalLocations(inputs)}.`
      : 'The clicked control changed state. The intermediate readings held.';
  if (layout.terminals && returned.lamps) {
    const changed = layout.terminals.flatMap(({ lamp: [x, y] }, index): NativePoint[] =>
      returned.lamps![index] !== current.lamps?.[index] ? [[x, y]] : []);
    const terminals = changed.length === 1 ? 'A terminal indicator' : 'Terminal indicators';
    const terminalResult = changed.length ? `${terminals} changed color at ${signalLocations(changed)}.`
      : `All ${layout.terminals.length} terminal indicators kept their colors.`;
    return `${intermediate} ${terminalResult}`;
  }
  const [x, y] = layout.lamp, indicator = boardPixelLocation(x, y);
  return `${intermediate} The final indicator at ${indicator} ${returned.lamp === current.lamp ? 'kept its color' : 'changed color'}.`;
}

function cascadeFocus(layout: Cascade) {
  const signals = layout.gates.flatMap(gate => [gate.box, ...[gate.cell, gate.output, ...gate.ports].map(([x, y]): NativeBox => [x, y, x, y])]);
  const indicators = layout.terminals?.map(terminal => terminal.lamp) ?? [layout.lamp];
  return [{ label: 'Controls, intermediate signals and final indicators',
    box: encloseReturnRegions(layout.controls[0]!, [...layout.controls, ...signals, ...indicators]) }];
}

const values = (rows: NativeRows, boxes: NativeBox[]) => {
  const measured = boxes.map(box => value(rows, box));
  return measured.some(color => color === null) ? null : measured as number[];
};
const size = ([left, top, right, bottom]: NativeBox): [number, number] => [right - left + 1, bottom - top + 1];
const sameAspect = (a: [number, number], b: [number, number]) => a[0] * b[1] === b[0] * a[1];
const fromEdge = (index: number, length: number, spacing: ScoredSpacing) => spacing.fromRight ? length - 1 - index : index;
function expectedSwitch(index: number, length: number, spacing: ScoredSpacing): boolean {
  const distance = fromEdge(index, length, spacing) - spacing.offset;
  return distance >= 0 && distance % spacing.period === 0;
}

function measure(observation: NativeObservation, rows: NativeRows, spacing: ScoredSpacing | null): State | null {
  const groups = framedRows(observation, rows);
  const candidates = groups.flatMap(controls => {
    const initial = values(rows, controls);
    if (controls.length < 3 || !initial || new Set(initial).size !== 1) return [];
    const [width, height] = size(controls[0]!);
    return groups.flatMap(receivers => {
      if (receivers === controls) return [];
      const side = receivers[0]![1] - controls[0]![1], receiverSize = size(receivers[0]!);
      if (Math.abs(side) < 4 * height) return [];
      const relocated = spacing && Math.sign(side) === spacing.receiverSide
        && sameAspect([width, height], spacing.control) && sameAspect(receiverSize, spacing.receiver);
      const contrasted = receivers.length === controls.length && receiverSize[1] === height && receiverSize[0] > width
        && new Set(values(rows, receivers)).size >= 2;
      return relocated || contrasted ? [{ controls, receivers, initial: initial[0]!, spacing: relocated ? spacing : null }] : [];
    });
  });
  return candidates.length === 1 ? { ...candidates[0]!, epoch: observation.level_epoch, attempts: [], inert: [],
    visited: [], coupled: false, count: 0, stopped: false, evidence: [] } : null;
}

function scoreSpacing(proposal: Pick<SpacingProposal, 'local' | 'index' | 'controls' | 'receivers'>, after: NativeObservation, frames: readonly NativeRows[]): ScoredSpacing | null {
  const { local, index, controls, receivers } = proposal, first = local.firstCoupled;
  const analogy = local.spacing;
  const newCoupling = first !== undefined && new Set(receivers).size >= 2;
  if ((!analogy && !newCoupling) || controls[index] !== local.initial) return null;
  for (const frame of frames) {
    const settings = values(frame, local.controls), outputs = values(frame, local.receivers);
    if (!settings || !outputs || new Set(outputs).size !== 1) continue;
    if (settings[index] === local.initial || settings.some((value, i) => i !== index && value !== controls[i])) continue;
    if (new Set(settings).size !== 2) continue;
    const active = settings.flatMap((value, i) => value !== local.initial ? [i] : []);
    if (active.length < 2) continue;
    const measurement = { epoch: after.level_epoch, score: after.levels_completed, control: size(local.controls[0]!),
      receiver: size(local.receivers[0]!), receiverSide: Math.sign(local.receivers[0]![1] - local.controls[0]![1]) };
    if (analogy && settings.every((value, i) => (value !== local.initial) === expectedSwitch(i, settings.length, analogy))) {
      return { ...analogy, ...measurement,
        evidence: [...new Set([...analogy.evidence, ...local.evidence, after.observation_ref])].slice(-8) };
    }
    if (!newCoupling || !active.includes(first!) || !receivers.includes(outputs[0]!)) continue;
    const period = active[1]! - active[0]!;
    if (period < 2 || settings.some((value, i) => (value !== local.initial) !== ((i - active[0]!) % period === 0))) continue;
    const fromRight = first! > (settings.length - 1) / 2;
    const offset = fromRight ? settings.length - 1 - active.at(-1)! : active[0]!;
    const mirrorOffset = fromRight ? active[0]! : settings.length - 1 - active.at(-1)!;
    return { ...measurement, period, offset, mirrorOffset, fromRight, evidence: [...local.evidence, after.observation_ref] };
  }
  return null;
}

export type DisplayAcquisition = { epoch: number; local: State | null; scored?: ScoredSpacing };
type DisplayStep = Pick<SpacingProposal, 'local' | 'index' | 'controls' | 'receivers'>;

export function acquireDisplayReturn(previous: DisplayAcquisition | undefined, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, first: NativeRows, second: NativeRows, frames: readonly NativeRows[]): DisplayAcquisition | undefined {
  if (command.action_ref !== 'ACTION6' || before.available_action_refs.some(ref => /^ACTION[1-5]$/.test(ref))) return previous;
  const record = previous?.epoch === before.level_epoch ? previous : {
    epoch: before.level_epoch, local: measure(before, first, null), ...(previous?.scored ? { scored: previous.scored } : {}),
  };
  const { local } = record;
  if (!local) return record;
  const { x, y } = command.data;
  const index = x === undefined || y === undefined ? -1 : local.controls.findIndex(([l, t, r, b]) => x >= l - 1 && x <= r + 1 && y >= t - 1 && y <= b + 1);
  if (index < 0) return record;
  const controls = values(first, local.controls), receivers = values(first, local.receivers);
  if (!controls || !receivers) return record;
  const step = { local, index, controls, receivers };
  if (after.levels_completed > before.levels_completed) {
    const scored = scoreSpacing(step, after, frames);
    return scored ? { ...record, scored } : record;
  }
  if (before.level_epoch !== after.level_epoch || before.state !== after.state) return record;
  const observed = checkDisplayToggle(step, second);
  if (!observed) return record;
  return { ...record, local: { ...local, coupled: true, firstCoupled: local.firstCoupled ?? index,
    evidence: [...local.evidence.slice(-3), before.observation_ref, after.observation_ref] } };
}

export function checkDisplayToggle({ local, index, controls, receivers }: DisplayStep, rows: NativeRows) {
  const next = values(rows, local.controls), outputs = values(rows, local.receivers);
  return !!next && !!outputs && next.every((ink, i) => i === index ? ink !== controls[i] : ink === controls[i])
    && outputs.some((ink, i) => ink !== receivers[i]);
}

export function observeRecalledSwitch(projection: NonNullable<ReturnType<typeof projectRecalledSwitch>>, rows: NativeRows) {
  const { local, index, controls, attempt } = projection, current = values(rows, local.controls);
  const changedAsSelected = !!current && current.every((ink, i) => i === index ? ink !== controls[i] : ink === controls[i]);
  return { matched: changedAsSelected, local: { ...local, attempts: [...local.attempts, attempt] } };
}

export function projectRecalledSwitch(previous: State | undefined, observation: NativeObservation, rows: NativeRows, transfer: DisplayAcquisition) {
  const { scored } = transfer;
  if (!scored || scored.score !== observation.levels_completed || scored.epoch !== observation.level_epoch) return null;
  const initial = previous ?? measure(observation, rows, scored);
  if (!initial?.spacing) return null;
  const local = initial;
  const controls = values(rows, local.controls), receivers = values(rows, local.receivers);
  if (!controls || !receivers || new Set(controls).size > 2) return null;
  const completed = controls.every((ink, i) => (ink !== local.initial) === expectedSwitch(i, controls.length, scored));
  const reversed = local.reversedSpacing || (completed && scored.mirrorOffset !== undefined
    && controls.length !== transfer.local?.controls.length);
  const currentModel = reversed && scored.mirrorOffset !== undefined
    ? { ...scored, fromRight: !scored.fromRight, offset: scored.mirrorOffset } : scored;
  const nextLocal: State = reversed ? { ...local, reversedSpacing: true } : local;
  const frequency = receivers.map(color => receivers.filter(ink => ink === color).length);
  const distinct = local.receivers.filter((_, i) => frequency[i] === Math.min(...frequency));
  const distance = ([l, , r]: NativeBox) => Math.min(...distinct.map(([left, , right]) => Math.abs(l + r - left - right)));
  const options = controls.map((_, index) => {
    const attempt = JSON.stringify([index, controls, receivers]);
    const preferred = expectedSwitch(index, controls.length, currentModel) !== (controls[index] !== local.initial);
    return { index, attempt, preferred };
  }).filter(candidate => !local.attempts.includes(candidate.attempt))
    .sort((a, b) => Number(b.preferred) - Number(a.preferred)
      || distance(local.controls[a.index]!) - distance(local.controls[b.index]!) || b.index - a.index);
  const option = options[0];
  if (!option || local.attempts.length >= 12) return null;
  return { local: nextLocal, ...option, controls, receivers, evidence: scored.evidence,
    rationale: displayRecallRationale({ period: currentModel.period, offset: currentModel.offset, fromRight: currentModel.fromRight,
      reversed: !!reversed, preferred: option.preferred, index: option.index, distance: distance(local.controls[option.index]!) / 2,
      controls, receivers, wanted: expectedSwitch(option.index, controls.length, currentModel),
      options: options.map(candidate => ({ index: candidate.index, preferred: candidate.preferred, distance: distance(local.controls[candidate.index]!) / 2 })) },
      [observation.observation_ref, ...scored.evidence]),
    novelty: !previous && local.controls.length !== transfer.local?.controls.length };
}

export function createSicDisplayCoupling(): NativeFamily<Proposal> {
  let state: State | null = null;
  let scored: ScoredSpacing | null = null;
  let cascade: CascadeState | null = null;
  let decide: NativeProgramHandle | undefined;
  const currentSpacing = (observation: NativeObservation) => scored?.epoch === observation.level_epoch
    && scored.score === observation.levels_completed ? scored : null;

  async function offerCascade(observation: NativeObservation, rows: NativeRows, remaining: number, mode: ReasoningMode,
    signal?: AbortSignal): Promise<Proposal | null> {
    const prior = cascade?.epoch === observation.level_epoch ? cascade : null;
    if (prior?.inconsistent) return null;
    const layout = prior?.layout ?? measureLogicCascade(observation, rows);
    if (!layout) return null;
    const current = readCascade(rows, layout);
    if (!current) return null;
    const ref = observation.observation_ref;
    const local = prior ?? { epoch: observation.level_epoch, layout, samples: [current], sampleRefs: [ref], refs: [ref], blocked: [] };
    const documented = local.sampleRefs?.length === local.samples.length && local.sampleRefs.every(Boolean)
      && new Set(local.sampleRefs).size === local.samples.length;
    const choice = chooseCascade(rows, layout, local.samples, current, local.blocked, remaining, documented ? ref : undefined);
    if (!choice) return null;
    const sources = choice.joint ? local.sampleRefs! : local.refs;
    const evidence: [string, ...string[]] = [ref, ...sources.filter(value => value !== ref)];
    const facts = { routeSupported: false, eligibleProbe: true, knownInteraction: false, mode };
    const decision = await decide?.run({ situation: facts }, { signal });
    if (decision?.result !== 'P05') return null;
    const box = layout.controls[choice.index]!;
    const [left, top, right, bottom] = box, x = Math.floor((left + right) / 2), y = Math.floor((top + bottom) / 2);
    const command = { action_ref: 'ACTION6', data: { x, y } }, actions = [command];
    const receivers = layout.terminals?.map(terminal => terminal.lamp) ?? [layout.lamp];
    const label = layout.terminals ? 'Compare the switch, gate signals, and all terminal lamps' : 'Compare the switch, intermediate signals, and final lamp';
    const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
    if (!witness) return null;
    const parent = 'G_official_completion';
    const objective = { kind: 'activate_observed_signal_cascade', scope: ref.split(':revision:', 1)[0]!, subjects: [layout.terminals ? 'terminal_lamps' : 'final_lamp'],
      parentObjective: parent, satisfactionContract: 'observe_official_progress_after_preparing_joint_inputs' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `signal-cascade:${need.id}`;
    const situation = choice.distance > 1 ? `Prepare an untested setting in ${choice.distance} switch changes and compare the intermediate signals.`
      : layout.terminals ? 'Test the new switch setting and compare its effect on every terminal lamp.'
        : 'Test the new switch setting and compare the intermediate signals with the final lamp.';
    const activation = Math.round(choice.predictedActivation * 100);
    const terminal = layout.terminals ? 'all terminal indicators' : 'the final indicator';
    const ranked = `SIC compared ${choice.settingsCompared} untested ${choice.settingsCompared === 1 ? 'setting' : 'settings'}. This setting ranked first among those SIC could start with an available click. The rules that fit earlier observations gave it an estimated activation score of ${activation} out of 100 for ${terminal}, before subtracting the cost of extra clicks.`;
    const next = choice.distance === 1 ? 'This click reaches that setting.'
      : choice.seen ? `This click revisits a known setting on the ${choice.distance}-click route to it.`
        : `This click visits a new intermediate setting on the ${choice.distance}-click route to it.`;
    const why = `${ranked} ${next}`;
    const expected = 'The selected control changes state. Compare the intermediate signals and the terminal indicators against their earlier states.';
    const choiceFacts = { distance: choice.distance, predictedActivation: choice.predictedActivation,
      settingsCompared: choice.settingsCompared, seen: choice.seen, hypotheses: choice.hypotheses,
      setting: choice.setting, terminals: layout.terminals?.length ?? 1, ranking: choice.ranking };
    const activeColor = local.samples.flatMap(sample => sample.controlInks).find(ink => ink !== layout.initial) ?? null;
    const detailedChoice = displayCascadeDetailRationale({ ...choice, current, controls: layout.controls,
      initial: layout.initial, activeColor, samples: local.samples, signals: layout.gates,
      indicators: receivers.map((box, index) => ({ box, ink: current.lamps?.[index] ?? current.lamp })),
      parallel: !!layout.terminals, previousChoice: prior?.previousChoice ?? null }, evidence);
    return { status: 'proposed', kind: displayCouplingId, actions, needId: need.id, cascade: { local, current, choice },
      steps: [{ action: command, expected_after: { setting: choice.setting }, point_binding: witness,
        resolutionExplanation: { why, expected, evidence, boardFocus: cascadeFocus(layout),
          choice: detailedChoice ?? cascadeChoice(choiceFacts, evidence) } }],
      binding: { observation_ref: ref, level_epoch: observation.level_epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
        edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy: 'P05', need: layout.terminals ? 'Find one setting that activates all terminal lamps'
        : 'Combine switch settings that activate the final lamp', mode, situation, agenda: [], evidence,
        triggerCard: decision.receipt.workflow, control: box, receivers, cascadeGates: layout.gates.map(gate => gate.box),
        distance: choice.distance, logicAlternatives: choice.hypotheses, ...(choice.joint ? { joint: choice.joint } : {}) },
      question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
      sicLocalDecision: { strategy: 'P05', objective: { id, label, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  return {
    id: displayCouplingId,
    async attachPrograms(registry) { decide = await registry.registerProgram(chooseLanding, {}, await landingModule()); },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (!currentSpacing(observation)) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal?.cascade || proposal?.sicSituationCard?.strategy === 'recheck_scored_switch_spacing' ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      if (cascade?.epoch === observation.level_epoch) return offerCascade(observation, rows, remaining, execution?.reasoningMode ?? 'exploration', execution?.signal);
      const local = state?.epoch === observation.level_epoch ? state : measure(observation, rows, currentSpacing(observation));
      if (!local) return offerCascade(observation, rows, remaining, execution?.reasoningMode ?? 'exploration', execution?.signal);
      if (local.stopped || local.count >= 12) return null;
      const controls = values(rows, local.controls), receivers = values(rows, local.receivers);
      if (!controls || !receivers) return null;
      const alternative = [...new Set(controls.filter(color => color !== local.initial))];
      if (alternative.length > 1) return null;
      const frequency = receivers.map(color => receivers.filter(value => value === color).length);
      const minority = local.receivers.filter((_, index) => frequency[index] === Math.min(...frequency));
      const options = local.controls.map(([l, t, r, b], index) => {
        const projected = controls.map((color, i) => i !== index ? color : color === local.initial ? alternative[0] ?? null : local.initial);
        return { index, point: [Math.floor((l + r) / 2), Math.floor((t + b) / 2)] as const,
          attempt: JSON.stringify([index, controls, receivers]), repeated: local.visited.includes(JSON.stringify(projected)),
          distance: Math.min(...minority.map(([x, , right]) => Math.abs(l + r - x - right))) };
      }).filter(option => !local.inert.includes(option.index) && !local.attempts.includes(option.attempt))
        .sort((a, b) => Number(a.repeated) - Number(b.repeated) || a.distance - b.distance || a.index - b.index);
      const analogy = local.spacing;
      const candidate = analogy && options.filter(option =>
        expectedSwitch(option.index, controls.length, analogy) !== (controls[option.index] !== local.initial))
        .sort((a, b) => fromEdge(a.index, controls.length, analogy) - fromEdge(b.index, controls.length, analogy))[0];
      const option = candidate || options[0];
      if (!option) return null;
      const [x, y] = option.point, command = { action_ref: 'ACTION6', data: { x, y } };
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref,
        ...new Set([...local.evidence, ...(candidate && analogy ? analogy.evidence : [])].filter(value => value !== ref))];
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        untested: { value: true, evidence }, coupled: { value: local.coupled, evidence }, canRecheck: { value: !!candidate, evidence },
      }, planners: { test_aligned_switch: () => command, vary_coupled_switches: () => command, recheck_scored_switch_spacing: () => command } });
      if (!selected) return null;
      const strategy = selected.id, label = displayCouplingStrategies[strategy], parent = 'G_official_completion';
      const alignment = option.repeated ? `Its center is ${option.distance / 2} pixels horizontally from an indicator with a less common value.`
        : `Among the controls that project a new setting, this one is closest to an indicator with a less common value, at ${option.distance / 2} pixels horizontally.`;
      const wanted = candidate && analogy ? expectedSwitch(option.index, controls.length, analogy) : undefined;
      const controlSite = boardPixelLocation(...option.point);
      const why = candidate && analogy ? `The earlier successful arrangement put an active control every ${analogy.period} positions from the ${analogy.fromRight ? 'right' : 'left'} edge. The control at ${controlSite} should be ${wanted ? 'active' : 'inactive'} in that pattern. It is the first available mismatch from the same edge.`
        : local.coupled ? `An earlier click changed both its own control and the remote row. ${alignment}`
          : `${alignment} A click can test whether that alignment corresponds to an interaction.`;
      const expected = wanted === undefined ? 'Compare the color of the selected control and the values in the separate indicator row after the click.'
        : `Check whether the control at ${controlSite} ${wanted ? 'takes the active color' : 'returns to the starting color'} and compare the separate indicator row.`;
      const objective = { kind: 'learn_remote_indicator_effect', scope: ref.split(':revision:', 1)[0]!, subjects: ['switches', 'separate_indicators'],
        parentObjective: parent, satisfactionContract: 'observe_how_switches_change_separate_indicators_and_confirm_progress' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `display-coupling:${need.id}`, actions = [command];
      const binding = await ObservedInputDomain.makeLocusWitness(observation, rows, option.point, { reason: label, evidence });
      const choiceFacts = { spacing: candidate && analogy ? { period: analogy.period, offset: analogy.offset,
        fromRight: analogy.fromRight, wanted: !!wanted } : null, repeated: option.repeated, distance: option.distance / 2,
        options: options.map(item => ({ index: item.index, repeated: item.repeated, distance: item.distance / 2 })), coupled: local.coupled };
      const detailedChoice = displaySpacingDetailRationale({ ...choiceFacts, index: option.index,
        controls: local.controls, controlInks: controls, receivers: local.receivers, receiverInks: receivers,
        initial: local.initial }, evidence);
      return { status: 'proposed', kind: displayCouplingId, actions, local, index: option.index, controls, receivers, attempt: option.attempt, needId: need.id,
        steps: [{ action: command, expected_after: null, point_binding: binding, resolutionExplanation: { why, expected, evidence,
          boardFocus: [{ label: 'Selected control', box: local.controls[option.index]! },
            { label: 'Separate indicator row', box: encloseReturnRegions(local.receivers[0]!, local.receivers.slice(1)) }],
          choice: detailedChoice ?? displayCouplingChoice(choiceFacts, evidence) } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Understand how to change the indicators', mode: candidate ? 'assimilation' : 'exploration',
          situation: !candidate && local.coupled ? 'A previous click changed the switch and the remote row. The rule linking them is still uncertain.' : label,
          agenda: entries, evidence, control: local.controls[option.index], receivers: local.receivers },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'indicator_rows_bound' : 'indicator_rows_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.cascade) {
        const { local, current, choice } = proposal.cascade, returned = readCascade(second, local.layout);
        const matched = returned?.setting === choice.setting && returned.controlInks.every((ink, i) => i === choice.index || ink === current.controlInks[i]);
        return { matched, seal_prefix: true, reason: matched ? 'cascade_switch_changed_as_projected' : 'cascade_switch_projection_contradicted' };
      }
      return { matched: null, seal_prefix: true, reason: 'measure_switch_and_remote_indicators' };
    },
    record(before, after, _command, first, second, proposal, _index, frames) {
      if (proposal.cascade) {
        const ref = after.observation_ref;
        if (after.levels_completed > before.levels_completed) {
          const { layout } = proposal.cascade.local, { choice, current } = proposal.cascade;
          const terminals = layout.terminals ?? [{ gate: layout.terminal, lamp: layout.lamp }];
          const bounds = encloseReturnRegions(layout.controls[0]!, [...layout.controls, ...layout.gates.map(gate => gate.box),
            ...terminals.map(terminal => terminal.lamp)]);
          const witness = observedCompletionFrame(frames, bounds, frame => {
            if (frame.length !== first.length || frame.some((row, y) => row.length !== first[y]?.length)) return false;
            const returned = readCascade(frame, layout);
            return !!returned && returned.setting === choice.setting && terminals.every(({ gate }, i) =>
              returned.active[gate] && (returned.lamps?.[i] ?? returned.lamp) !== layout.initial)
              && terminals.some(({ gate }) => !current.active[gate]);
          });
          return { events: [], ...(witness ? { resolutionCompletion: witness, reviewEvidence: terminals.length > 1
            ? 'The winning animation shows the chosen setting and every terminal indicator active.'
            : 'The winning animation shows the chosen setting and the final indicator active.' } : {}) };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const { local, current, choice } = proposal.cascade, returned = readCascade(second, local.layout);
        const prior = returned ? local.samples.find(sample => sample.setting === returned.setting) : null;
        const inconsistent = !returned || !!prior && JSON.stringify([prior.lamp, prior.lamps, prior.active, prior.ports])
          !== JSON.stringify([returned.lamp, returned.lamps, returned.active, returned.ports]);
        const matched = returned?.setting === choice.setting;
        cascade = { ...local, samples: returned && !prior ? [...local.samples, returned] : local.samples,
          ...(local.sampleRefs && returned && !prior ? { sampleRefs: [...local.sampleRefs, ref] } : {}),
          refs: [...local.refs.slice(-5), ref], blocked: matched ? local.blocked : [...local.blocked, `${current.setting}:${choice.index}`],
          previousChoice: matched && !inconsistent ? { goalSetting: choice.ranking.goalSetting, nextSetting: choice.setting,
            distance: choice.distance, hypotheses: choice.hypotheses, sampleCount: local.samples.length,
            decisionRef: before.observation_ref, returnRef: ref } : null,
          ...(inconsistent ? { inconsistent: true as const } : {}) };
        if (!returned || !matched || inconsistent) return { events: [] };
        const focus = cascadeFocus(local.layout);
        const resolutionAnimation = observedTrackedRegions(frames, second, focus) ?? observedSettledRegions(first, second, focus);
        return { events: [], reviewEvidence: describeCascadeReturn(local.layout, current, returned),
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (after.levels_completed > before.levels_completed) {
        scored = scoreSpacing(proposal, after, frames);
        const { controls, receivers } = proposal.local;
        const witness = scored ? observedCompletionFrame(frames, encloseReturnRegions(controls[0]!, [...controls, ...receivers]),
          frame => scoreSpacing(proposal, after, [frame]) !== null) : undefined;
        return { events: [], ...(witness ? { resolutionCompletion: witness,
          reviewEvidence: 'The winning animation shows the selected control changing and the separate indicators reaching a common value.' } : {}) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const { local, index } = proposal, controls = values(second, local.controls), receivers = values(second, local.receivers);
      const localChanges = controls?.flatMap((color, i) => color !== proposal.controls[i] ? [i] : []) ?? [];
      const remoteChanges = receivers?.flatMap((color, i) => color !== proposal.receivers[i] ? [i] : []) ?? [];
      const unchanged = before.frame_hash === after.frame_hash;
      const coupled = localChanges.includes(index) && remoteChanges.length > 0;
      state = { ...local, count: local.count + 1, stopped: !controls || !receivers, coupled: local.coupled || coupled,
        ...(local.firstCoupled === undefined && coupled ? { firstCoupled: index } : {}),
        spacing: localChanges.length === 1 && localChanges[0] === index ? local.spacing ?? null : null,
        attempts: [...local.attempts, proposal.attempt], inert: unchanged ? [...local.inert, index] : local.inert,
        visited: [...local.visited, JSON.stringify(proposal.controls)], evidence: [...local.evidence.slice(-4), after.observation_ref] };
      const events = [{ status: coupled ? 'remote_indicator_change_observed' : unchanged ? 'no_visible_change' : 'other_visible_change',
        control: index, changed_indicators: remoteChanges, evidence: [before.observation_ref, after.observation_ref] }];
      const box = local.controls[index]!;
      const [left, top, right, bottom] = box;
      const site = boardPixelLocation(Math.floor((left + right) / 2), Math.floor((top + bottom) / 2));
      const ink = controls?.[index], priorInk = proposal.controls[index]!;
      const palette = after.palette ?? before.palette ?? [];
      const changed = countChangesInside(first, second, box);
      const localDetail = ink === undefined
        ? changed ? `The control at ${site} changed across ${changed} pixels. Its returned color could not be measured as one value.`
          : `The control at ${site} kept its visible pattern.`
        : ink === priorInk ? `The control at ${site} kept its ${colorName(ink, palette)} color.`
          : `The control at ${site} changed from ${colorName(priorInk, palette)} to ${colorName(ink, palette)}.`;
      const remoteDetail = receivers ? `${remoteChanges.length} of the ${receivers.length} separate indicators changed color.`
        : 'The returned indicator row could not be read as the same set of values.';
      const focus = [{ label: 'Selected control', box }, { label: 'Separate indicator row', box: encloseReturnRegions(local.receivers[0]!, local.receivers.slice(1)) }];
      const resolutionAnimation = observedTrackedRegions(frames, second, focus);
      return { events, reviewEvidence: `${localDetail} ${remoteDetail}`, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state, scored, cascade }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      scored = structuredClone((value.scored as ScoredSpacing | null | undefined) ?? null);
      cascade = structuredClone((value.cascade as CascadeState | null | undefined) ?? null);
    },
  };
}

// Public geometry and readings only.
export { measure as readDisplay, values as panelValues };
