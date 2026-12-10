import { acquireFields, fieldDirections, fieldStates, linkedControl, pairedControls } from '../logos-engine/v6-field-service-observation.ts';
import { framedPatterns, type FramedPattern } from '../logos-engine/v6-geometric-scene.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { fieldIsolationChoice, fieldSupplyChoice, supplyChoiceFacts, measureIsolationReturn, measureSupplyReturn, measureSupplyCompletionReturn, fieldSupplyReturnFocus,
  type FieldIsolationReturn, type RelayBasis } from './field-isolation-clarity.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { acquireSupplyCalibration, bindSupply, chooseSupplyCommand, compareSupplyControls, consolidateSupply, observeDirectSupplyDelivery,
  observeSupplyRelease, reviewSupplyReturn, supplyOutcome,
  type SupplyCalibration, type SupplyChoice, type SupplyLayout, type SupplyModel } from './supply-distribution.ts';

export const fieldIsolationId = 'sic_field_isolation';
export const learnFieldIsolationId = 'sic_learn_field_isolation';

export type ClickFieldEvidence = { readonly point: NativePoint; readonly family: string; readonly beforeRef: string; readonly afterRef: string;
  readonly levelEpoch: number; readonly fields: readonly Field[]; readonly before: Snapshot; readonly after: Snapshot };

export function measureClickFields(before: NativeRows, after: NativeRows, context: Omit<ClickFieldEvidence, 'fields' | 'before' | 'after'>): ClickFieldEvidence | null {
  const fields = acquireFields(before, after, [context.beforeRef, context.afterRef]);
  return fields.length >= 2 && fields.length <= 6 ? { ...context, fields, before: fieldStates(before, fields), after: fieldStates(after, fields) } : null;
}
export const fieldIsolationStrategies = {
  test_compact_control: 'Test the uniquely smallest framed control',
  compare_repeated_field_effect: 'Repeat the control and compare the field changes',
  test_inverse_field_effect: 'Test whether a contrasting control restores the previous field state',
  isolate_noncontributing_branch: 'Change the control aligned with the other field',
  repeat_isolated_field_effect: 'Repeat the measured effect with the other field isolated',
  activate_verified_relay: 'Open the access to the previously verified relay',
  enable_pending_receiver: 'Open access to a receiver with visible room',
  protect_saturated_receiver: 'Isolate the filled receiver before delivering again',
  close_possible_loss: 'Close the branch leading to the grate and check that the contents are preserved',
  deliver_observed_supply: 'Deliver from the measured supply to the open fields',
  charge_storage: 'Add supply and check where it accumulates',
  test_release: 'Test whether storage releases into the prepared receivers',
  release_stored_supply: 'Open the linked outlet and verify that stored supply reaches the receivers',
} as const;
const priorities = ['repeat_isolated_field_effect', 'isolate_noncontributing_branch', 'test_inverse_field_effect',
  'compare_repeated_field_effect', 'test_compact_control'] as const;
const graph = compileStrategyGraph({ id: 'isolate_a_contributing_field', version: 1, order: 'FALLBACK', priorities,
  strategies: {
    test_compact_control: [{ fact: 'discover', expected: true, label: 'A compact framed control can test for a distant effect' }],
    compare_repeated_field_effect: [{ fact: 'repeat', expected: true, label: 'One click changed two persistent fields' }],
    test_inverse_field_effect: [{ fact: 'reverse', expected: true, label: 'A contrasting pattern fits the size of the first control' }],
    isolate_noncontributing_branch: [{ fact: 'isolate', expected: true, label: 'The original field appearances are restored and only one field showed a distinct replacement' }],
    repeat_isolated_field_effect: [{ fact: 'serve', expected: true, label: 'The aligned control changed orientation while both field contents stayed in place' }],
  },
}, ['discover', 'repeat', 'reverse', 'isolate', 'serve']);
type Phase = 'discover' | 'repeat' | 'reverse' | 'restore' | 'isolate' | 'serve';
type Field = ReturnType<typeof acquireFields>[number];
type Snapshot = ReturnType<typeof fieldStates>;
type Target = { bbox: NativeBox; point: NativePoint; orientation?: string };
type State = { epoch: number; phase: Phase; forward: Target; inverse: Target | null; gate: Target | null; fields: Field[];
  history: Snapshot[]; other: string | null; count: number; stopped: boolean; evidence: string[]; supplyCalibration?: SupplyCalibration | null;
  previousServe?: FieldIsolationReturn };
type IsolationProposal = NativeProposal & { local: State; target: Target; needId: string };
type Distribution = { epoch: number; layout: SupplyLayout; refs: string[]; stopped: boolean;
  previousReturn?: FieldIsolationReturn; relayBasis?: RelayBasis };
type SupplyProposal = NativeProposal & { distribution: Distribution; choice: SupplyChoice; needId: string };
type Proposal = IsolationProposal | SupplyProposal;
const isSupplyProposal = (proposal: Proposal): proposal is SupplyProposal => 'distribution' in proposal;
const extent = ([l, t, r, b]: NativeBox) => [r - l + 1, b - t + 1];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const matches = (a: Snapshot, b: Snapshot) => Object.keys(a).every(id => a[id]?.appearance_digest === b[id]?.appearance_digest);
const locate = (pattern: FramedPattern): Target => ({ bbox: pattern.bbox, point: pattern.center });
const position = ([x, y]: NativePoint) => `column ${x + 1}, row ${y + 1}`;

function fieldPosition({ bbox: [l, t, r, b] }: Field) {
  return position([Math.floor((l + r) / 2), Math.floor((t + b) / 2)]);
}

function pixelSpan([minimum, maximum]: readonly [number, number]) {
  return minimum === maximum ? `${minimum} ${minimum === 1 ? 'pixel' : 'pixels'}` : `${minimum} to ${maximum} pixels`;
}

function describeFieldTrial(next: State, phase: 'discover' | 'repeat') {
  const from = next.history.at(-2)!, to = next.history.at(-1)!;
  const initial = fieldDirections(next.history[0]!, next.history[1]!);
  const measured = fieldDirections(from, to);
  return next.fields.map(field => {
    const at = fieldPosition(field), earlier = from[field.id], returned = to[field.id];
    if (earlier.appearance_digest === returned.appearance_digest) return `The field at ${at} kept its appearance.`;
    if (returned.opaque_replacement) return `The field at ${at} shows a new color. Its filled span remains unverified for this return.`;
    if (earlier.opaque_replacement) return `The field at ${at} shows a measurable filled span of ${pixelSpan(returned.pixel_extent_interval)} again.`;
    const previous = pixelSpan(earlier.pixel_extent_interval), current = pixelSpan(returned.pixel_extent_interval);
    const span = previous === current ? `The field at ${at} changed appearance while its filled span stayed at ${current}.`
      : `The field at ${at} changed its filled span from ${previous} to ${current}.`;
    const change = measured[field.id];
    const agreement = phase === 'repeat' && (change === -1 || change === 1) && change === initial[field.id]
      ? ` This repeats the earlier ${change > 0 ? 'increase' : 'decrease'}.` : '';
    return span + agreement;
  }).join(' ');
}

function explainIsolation(phase: Phase, target: Target, local: State) {
  const at = position(target.point);
  switch (phase) {
    case 'discover': return { why: `The smallest framed square is a distinct control candidate at ${at}. Clicking it measures whether it has an effect elsewhere.`,
      expected: 'Compare the regions outside the clicked square and record which of them change.' };
    case 'repeat': return { why: `The first click changed ${local.fields.length} fields. Repeat the same input to test which changes recur and which depend on the current contents.`,
      expected: 'Compare the direction and appearance of the changes in each previously affected field.' };
    case 'reverse': return { why: `The contrasting control at ${at} has the same size as the first one. It is a candidate for reversing the repeated field changes.`,
      expected: 'Check whether the fields recover the appearances they had after the first click.' };
    case 'restore': return { why: 'The contrasting control reversed the last change. Use it again to recover the starting contents before isolating one field.',
      expected: 'Compare the two fields with their original appearances.' };
    case 'isolate': return { why: `One field showed a distinct replacement. The control at ${at} lines up with the other field and could isolate that field before the next trial.`,
      expected: 'Look for the aligned control to turn while the contents of the fields stay fixed.' };
    case 'serve': return { why: 'The aligned control turned while the fields stayed fixed. Applying the previously measured input again tests whether the other field can now be preserved.',
      expected: 'Check that the useful field changes and compare the isolated field with its previous appearance.' };
  }
}

function firstControl(patterns: FramedPattern[], rows: NativeRows) {
  const compact = patterns.filter(pattern => {
    const [w, h] = extent(pattern.bbox);
    const [x, y] = pattern.center;
    return w === h && w! <= Math.min(rows.length, rows[0]!.length) / 4 && pattern.mask.length === 1 &&
      pattern.foreground_area >= 2 && pattern.foreground_area === pattern.scale ** 2 && rows[y]?.[x] === pattern.color;
  }).sort((a, b) => extent(a.bbox)[0]! - extent(b.bbox)[0]!);
  const first = compact[0], second = compact[1];
  return first && (!second || !same(extent(first.bbox), extent(second.bbox))) ? locate(first) : null;
}

function isolatedGate(local: State, rows: NativeRows) {
  const novel = local.fields.filter(field => local.history.some(sample => sample[field.id].opaque_replacement));
  if (novel.length !== 1) return null;
  const directions = fieldDirections(local.history[0]!, local.history[1]!);
  const other = local.fields.filter(field => field !== novel[0] && directions[field.id] === directions[novel[0]!.id]);
  if (other.length !== 1) return null;
  const gate = linkedControl(other[0]!, pairedControls(rows)) as Target | null;
  return gate ? { gate, other: other[0]!.id as string } : null;
}

async function supplyProposal(
  family: string, observation: NativeObservation, rows: NativeRows, distribution: Distribution,
): Promise<SupplyProposal | null> {
  const { layout, refs, stopped } = distribution;
  const choice = !stopped && chooseSupplyCommand(rows, layout);
  if (!choice) return null;
  const strategies = { open_relay: 'activate_verified_relay', open_receiver: 'enable_pending_receiver',
    protect_receiver: 'protect_saturated_receiver', deliver: 'deliver_observed_supply',
    charge_storage: 'charge_storage', test_release: 'test_release', release_store: 'release_stored_supply', close_loss: 'close_possible_loss' } as const;
  const strategy = strategies[choice.kind], label = fieldIsolationStrategies[strategy], parent = 'G_official_completion';
  const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...refs.filter(value => value !== ref)];
  const { point: [x, y], bbox } = choice.target, action = { action_ref: 'ACTION6', data: { x, y } };
  const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
  const objective = { kind: 'distribute_observed_supply', scope: ref.split(':revision:', 1)[0]!, subjects: layout.receivers.map(basin => basin.box.join(',')),
    parentObjective: parent, satisfactionContract: 'all_receivers_filled_without_depleting_the_supply_early' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = family + ':' + need.id;
  return { status: 'proposed', kind: family, distribution, choice, needId: need.id, actions: [action],
    steps: [{ action, expected_after: null, point_binding: witness,
      resolutionExplanation: { ...choice.explanation, evidence, alternatives: compareSupplyControls(rows, layout, choice),
        choice: fieldSupplyChoice(supplyChoiceFacts(rows, layout, choice, {
          ...(distribution.previousReturn ? { previousReturn: distribution.previousReturn } : {}),
          ...(distribution.relayBasis ? { relayBasis: distribution.relayBasis } : {}),
        }), evidence), retainDecisionBoard: true,
        boardFocus: [{ label: 'Selected control', box: bbox }, ...layout.receivers.map(receiver => ({ label: 'Receiving area', box: receiver.box }))] } }],
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    sicSituationCard: { strategy, need: 'Supply all receivers and preserve those already filled',
      mode: choice.kind === 'test_release' || choice.kind === 'release_store' ? 'exploration' : 'solving',
      situation: label, agenda: [], evidence, control: bbox, fields: layout.receivers.map(receiver => receiver.box),
      ...(layout.lossOutlets ? { lossOutlets: layout.lossOutlets.map(outlet => outlet.box) } : {}),
      ...(layout.stored ? { stores: layout.stores.map(store => store.box) }
        : { relay: layout.relay.box, reserve: layout.stock.box, buffered: layout.buffered === true }) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
      preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
}

export function createSicFieldIsolation(family = fieldIsolationId): NativeFamily<Proposal> {
  const learns = family === learnFieldIsolationId;
  let state: State | null = null;
  let supply: (SupplyModel & { relayBasis?: RelayBasis }) | null = null;
  let distribution: Distribution | null = null;
  return {
    id: family,
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || observation.available_action_refs.some(action => /^ACTION[1-5]$/.test(action)) ||
        !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped || (prior?.count ?? 0) >= 20) return null;
      const model = supply?.completed === observation.levels_completed ? supply : null;
      const click = learns && !prior ? execution?.readClickFields?.() : null;
      const clickSupported = click?.afterRef === observation.observation_ref && click.levelEpoch === observation.level_epoch;
      if (!model && learns && !prior && !clickSupported) return null;
      const patterns = framedPatterns(rows, geometricComponents(rows));
      if (model) {
        const current = distribution?.epoch === observation.level_epoch ? distribution : null;
        const pump = current ? null : firstControl(patterns, rows);
        const layout = current?.layout ?? bindSupply(rows, pump, model);
        if (layout) {
          const candidate = await supplyProposal(family, observation, rows, current ?? {
            epoch: observation.level_epoch, layout, refs: model.refs, stopped: false,
            ...(model.relayBasis ? { relayBasis: model.relayBasis } : {}),
          });
          if (candidate) return candidate;
        }
      }
      if (learns && !prior && !clickSupported) return null;
      const forward = prior?.forward ?? firstControl(patterns, rows);
      if (!forward || !patterns.some(pattern => same(pattern.bbox, forward.bbox) && same(pattern.center, forward.point))) return null;
      if (click && !click.point.every((value, axis) => value >= forward.bbox[axis]! && value <= forward.bbox[axis + 2]!)) return null;
      if (click && !matches(fieldStates(rows, click.fields), click.after)) return null;
      const local: State = prior ?? { epoch: observation.level_epoch, phase: click ? 'repeat' : 'discover', forward, inverse: null, gate: null,
        fields: click ? [...click.fields] : [], history: click ? [click.before, click.after] : [], other: null, count: 0, stopped: false,
        evidence: click ? [click.beforeRef, click.afterRef] : [] };
      const { phase } = local;
      const contrast = phase === 'discover' || phase === 'reverse' ? patterns.filter(pattern => !same(pattern.bbox, forward.bbox) &&
        same(extent(pattern.bbox), extent(forward.bbox)) && pattern.mask.length > 1) : [];
      if (phase === 'discover' && (contrast.length !== 1 || pairedControls(rows).length < 2)) return null;
      const target = phase === 'isolate' ? local.gate : phase === 'reverse' ? contrast.length === 1 ? locate(contrast[0]!) : null
        : phase === 'restore' ? local.inverse : forward;
      if (!target) return null;
      const [x, y] = target.point, command = { action_ref: 'ACTION6', data: { x, y } };
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        discover: { value: phase === 'discover', evidence }, repeat: { value: phase === 'repeat', evidence },
        reverse: { value: phase === 'reverse' || phase === 'restore', evidence }, isolate: { value: phase === 'isolate', evidence },
        serve: { value: phase === 'serve', evidence },
      }, planners: { test_compact_control: () => command, compare_repeated_field_effect: () => command, test_inverse_field_effect: () => command,
        isolate_noncontributing_branch: () => command, repeat_isolated_field_effect: () => command } });
      if (!selected) return null;
      const strategy = selected.id, label = fieldIsolationStrategies[strategy], parent = 'G_official_completion';
      const objective = { kind: 'change_one_linked_field', scope: ref.split(':revision:', 1)[0]!, subjects: ['framed_controls', 'observed_fields'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_preserving_the_isolated_field' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `${learns ? family : 'field-isolation'}:${need.id}`;
      const actions = [command], binding = await ObservedInputDomain.makeLocusWitness(observation, rows, target.point, { reason: label, evidence });
      return { status: 'proposed', kind: family, actions, local, target, needId: need.id,
        steps: [{ action: command, expected_after: null, point_binding: binding, resolutionExplanation: { ...explainIsolation(phase, target, local), evidence,
          choice: fieldIsolationChoice(local, target, evidence), retainDecisionBoard: true,
          boardFocus: [{ label: 'Selected control', box: target.bbox }, ...local.fields.map(field => ({ label: 'Tracked field', box: field.bbox }))] } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Change the useful field while preserving the other field',
          mode: phase === 'serve' ? 'solving' : 'exploration', situation: label, agenda: entries, evidence, control: target.bbox,
          fields: local.fields.map(field => field.bbox), ...(click ? { clickSource: click.family, observedPoint: click.point } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'field_control_bound' : 'field_control_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isSupplyProposal(proposal)) {
        const received = supplyOutcome(proposal.choice, proposal.distribution.layout, first, second);
        return { matched: received !== null, seal_prefix: true, reason: received ?? 'supply_return_contradicted' };
      }
      const { local } = proposal;
      const measured = fieldStates(second, local.fields);
      const matched = local.phase === 'serve' ? measured[local.other!]?.appearance_digest === local.history.at(-1)![local.other!]?.appearance_digest : null;
      return { matched, seal_prefix: true, reason: 'compare_linked_fields_and_control' };
    },
    record(before, after, _command, first, second, proposal, _index, frames) {
      if (isSupplyProposal(proposal)) {
        const prior = proposal.distribution;
        const refs = [...prior.refs.slice(-5), after.observation_ref];
        if (after.levels_completed > before.levels_completed && supply) {
          supply = { ...supply, completed: after.levels_completed, refs, continued: true };
          const release = observeSupplyRelease(prior.layout, first, frames, proposal.choice);
          if (release) {
            supply = { ...supply, releaseObserved: true };
            const measured = release.frameIndex !== null ? measureSupplyCompletionReturn(proposal.choice, prior.layout, first, frames,
              before.observation_ref, after.observation_ref, 'stored_supply_released_to_receivers',
              { level: before.level_epoch, animationFrame: release.frameIndex + 1 }) : undefined;
            const comparison = measured?.completion?.beforeAnimationFrame;
            return { events: [], reviewEvidence: `The animation shows material leaving storage and reaching ${release.receivers} receiving areas.`,
              resolutionCompletion: { frameIndex: release.frameIndex, bounds: release.bounds,
                ...(comparison === undefined ? {} : { beforeFrameIndex: comparison - 1 }) },
              ...(measured ? { resolutionObservation: measured } : {}) };
          }
          if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
            const direct = observeDirectSupplyDelivery(prior.layout, first, frames, proposal.choice);
            if (direct) return { events: [], resolutionCompletion: direct,
              ...(direct.frameIndex !== null && frames[direct.frameIndex] ? { resolutionObservation: measureSupplyReturn(proposal.choice, prior.layout, first,
                frames[direct.frameIndex]!, before.observation_ref, after.observation_ref, 'observed_stock_delivered_to_a_basin',
                { level: before.level_epoch, animationFrame: direct.frameIndex + 1 }) } : {}),
              reviewEvidence: `The visible stock decreased while ${direct.receivers} open ${direct.receivers === 1 ? 'receiver gained' : 'receivers gained'} material in the same animation frame.` };
            if (proposal.choice.kind === 'deliver') return { events: [],
              reviewEvidence: 'SIC sent a delivery from the measured stock toward the open receivers. The final distribution remains unverified in the return.' };
          }
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const received = supplyOutcome(proposal.choice, prior.layout, first, second);
        const measured = measureSupplyReturn(proposal.choice, prior.layout, first, second,
          before.observation_ref, after.observation_ref, received ?? 'supply_return_contradicted');
        const { previousReturn: _previousReturn, ...retained } = prior;
        distribution = { ...retained, refs, stopped: received === null, ...(measured ? { previousReturn: measured } : {}) };
        const proof = measured ? observedTrackedRegions(frames ?? [], second, fieldSupplyReturnFocus(measured, proposal.choice.target.bbox)) : undefined;
        return { events: [], ...(measured ? { resolutionObservation: measured } : {}),
          ...(received ? reviewSupplyReturn(proposal.choice, prior.layout, first, second, frames, received) : {}),
          ...(proof ? { resolutionAnimation: proof } : {}) };
      }
      const { local, target } = proposal, { phase } = local;
      if (after.levels_completed > before.levels_completed && phase === 'serve') {
        const consolidated = consolidateSupply(local.supplyCalibration ?? null, local.forward.bbox, after.levels_completed, after.observation_ref);
        const calibrationRef = local.supplyCalibration?.refs.at(-1);
        supply = consolidated ? { ...consolidated, ...(calibrationRef
          ? { relayBasis: { extent: consolidated.relay, calibrationRef } } : {}) } : null;
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
          const isolated = local.fields.find(field => field.id === local.other);
          if (isolated) {
            const previous = fieldStates(first, local.fields);
            const transition = firstSceneChange(first, frames);
            const oldFrames = transition < 0 ? frames : frames.slice(0, transition);
            const bounds = encloseReturnRegions(isolated.bbox, local.fields.map(field => field.bbox));
            const proof = observedCompletionFrame(oldFrames, bounds, frame => {
              const returned = fieldStates(frame, local.fields);
              return returned[isolated.id]?.appearance_digest === previous[isolated.id]?.appearance_digest
                && local.fields.some(field => field !== isolated && returned[field.id]?.appearance_digest !== previous[field.id]?.appearance_digest);
            });
            if (proof) return { events: [], resolutionCompletion: { ...proof, effectOnly: true },
              ...(proof.frameIndex !== null && oldFrames[proof.frameIndex] ? { resolutionObservation: measureIsolationReturn(local, target, first,
                oldFrames[proof.frameIndex]!, local.fields, before.observation_ref, after.observation_ref, 'isolated_field_preserved', undefined,
                { level: before.level_epoch, animationFrame: proof.frameIndex + 1, effectOnly: true }) } : {}),
              reviewEvidence: 'The animation shows a change in the active field while the isolated field keeps its previous appearance. The exact winning condition remains open.' };
          }
          return { events: [], reviewEvidence: 'SIC repeated the measured field control after turning the isolating control. The separate effects on the fields remain unverified in the final return.' };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const evidence = [...local.evidence.slice(-4), after.observation_ref];
      const next = { ...local, count: local.count + 1, evidence };
      if (phase === 'discover') {
        const fields = acquireFields(first, second, [before.observation_ref, after.observation_ref]);
        if (fields.length < 2 || fields.length > 6) next.stopped = true;
        else Object.assign(next, { fields, history: [fieldStates(first, fields), fieldStates(second, fields)], phase: 'repeat' });
      } else {
        const present = fieldStates(second, local.fields), history = [...local.history, present];
        next.history = history;
        if (phase === 'repeat') {
          const initial = fieldDirections(history[0]!, history[1]!), repeated = fieldDirections(history[1]!, present);
          next.stopped = !Object.values(repeated).some(Boolean) || Object.keys(initial).some(id => repeated[id] !== 0 && repeated[id] !== initial[id] && !present[id]?.opaque_replacement);
          next.phase = 'reverse';
        } else if (phase === 'reverse') {
          next.stopped = !matches(present, history[1]!);
          next.inverse = target;
          next.phase = 'restore';
        } else if (phase === 'restore') {
          const isolated = matches(present, history[0]!) && isolatedGate(next, second);
          if (isolated) Object.assign(next, isolated, { phase: 'isolate' });
          else next.stopped = true;
        } else if (phase === 'isolate') {
          const toggled = pairedControls(second).filter(gate => same(gate.point, target.point) && gate.orientation !== target.orientation);
          next.stopped = toggled.length !== 1 || !matches(present, local.history.at(-1)!);
          next.phase = 'serve';
        } else {
          const previous = local.history.at(-1)!;
          next.stopped = matches(present, previous) || present[local.other!]?.appearance_digest !== previous[local.other!]?.appearance_digest;
          if (!next.stopped && local.gate?.orientation) {
            next.supplyCalibration = acquireSupplyCalibration(local.supplyCalibration ?? null, first, second,
              local.gate.orientation, [before.observation_ref, after.observation_ref]);
          }
        }
      }
      const measuredReturn = measureIsolationReturn(local, target, first, second, next.fields, before.observation_ref, after.observation_ref,
        next.stopped ? 'field_prediction_refuted' : 'field_comparison_supported', next.stopped ? undefined : next.phase, undefined,
        { gate: next.gate, other: next.other });
      if (phase === 'serve' && measuredReturn) next.previousServe = measuredReturn;
      state = next;
      const measuredTrial = (phase === 'discover' || phase === 'repeat') && next.history.length >= 2;
      const reviewEvidence = measuredTrial ? describeFieldTrial(next, phase)
        : next.stopped ? 'The observed fields or control did not match the current prediction.' : {
        discover: 'The return did not identify enough separate fields to track the effect.',
        repeat: 'The return did not establish a comparison with the first click.',
        reverse: 'The tracked fields returned to their appearances after the first click.',
        restore: 'The fields returned to their starting appearances. An aligned control was found for one field.',
        isolate: 'The aligned control turned while the contents of the fields stayed fixed.',
        serve: 'The measured input changed the active contents while the isolated field kept its previous appearance.',
      }[phase];
      const proof = next.fields.length ? observedTrackedRegions(frames ?? [], second, [
        { label: 'Tested control', box: target.bbox },
        ...next.fields.map(field => ({ label: `Field at ${fieldPosition(field)}`, box: field.bbox })),
      ]) : undefined;
      return { events: [], reviewEvidence,
        ...(measuredReturn ? { resolutionObservation: measuredReturn } : {}),
        ...(proof ? { resolutionAnimation: proof } : {}) };
    },
    state: () => ({ state, supply, distribution }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      supply = structuredClone((value.supply as (SupplyModel & { relayBasis?: RelayBasis }) | undefined) ?? null);
      distribution = structuredClone((value.distribution as Distribution | undefined) ?? null);
    },
  };
}
