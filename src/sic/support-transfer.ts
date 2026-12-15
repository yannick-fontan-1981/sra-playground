import { dueRepairs, resumeRepairs, observeRepairs, type PendingRepairs, type RepairEvidence } from './inner-voice-obligations.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { intermediateAccess, type Intermediate } from './inner-voice-intermediate.ts';
import { stackCorrection, stackGoal } from './correction-readers.ts';
import { forecastCorrection, reviewCorrection, type Correction } from './inner-voice-correction.ts';
import { phasePlan } from './decision-phases.ts';
import type { Coherence } from './coherence-library.ts';
import { planReplacement, receiveAt, releasedPlace, observedReplacement,
  type Replacement, type Reception, type Vacancy } from './support-replacement.ts';
import { supportPriority } from './replacement-use.ts';
import { stackQuestions, conservedWidth } from './resource-questions.ts';
import { declaredSupportOrders, planSupportTransfers, measureOrderedSupportScene, measureSupportBand,
  orderedSupportSelectionMatches, type OrderedSupportPolicy, type OrderedSupportScene, type MaterialBand } from '../logos-engine/v6-ordered-support.ts';
import { ObservedInputDomain, v6Canonical } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeCommand, NativeFamily, NativeObservation, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { sicNeedId } from './need-identity.ts';
import { supportChoiceRationale } from './choice-ordered-support-rationale.ts';

export const supportTransferId = 'sic_ordered_support_transfer';
const objective = 'G_official_completion';
const strategy = 'transfer_exposed_member';
const graph = compileStrategyGraph({ id: 'complete_ordered_support', version: 1, order: 'FALLBACK', priorities: [strategy],
  strategies: { [strategy]: [{ fact: 'referenceBound', expected: true, label: 'Repeated supports and a distinct receiving reference are visible' }] },
}, ['referenceBound']);

type Transfer = { source: number; destination: number; member: MaterialBand; expected: number[][]; remaining: number };
type TransferProposal = NativeProposal & { replacement?: Replacement; reception?: Reception; intermediate?: Intermediate; correction?: Correction; transfer: Transfer; scene: OrderedSupportScene; before: NativeRows; key: string; needId: string };
const same = (a: unknown, b: unknown) => v6Canonical(a) === v6Canonical(b);

async function observeCompletedStack(proposal: TransferProposal, index: number, before: NativeObservation,
  after: NativeObservation, rows: NativeRows, frames: readonly NativeRows[],
  read: (current: OrderedSupportScene, frame: number) => void) {
  const { scene, transfer } = proposal;
  const stack = transfer.expected[scene.target]!;
  if (index !== 1 || transfer.remaining !== 1 || transfer.destination !== scene.target
    || !stack.length || transfer.expected.some((other, support) => support !== scene.target && other.length)) return;
  const visible = new Set(publicCompletionFrames(before, after, rows, frames));
  for (const [frameIndex, frame] of frames.entries()) {
    if (!visible.has(frame)) continue;
    const observed = await measureOrderedSupportScene(frame);
    if (observed?.target !== scene.target || !same(observed.configuration, transfer.expected)
      || !same(observed.structural_supports, scene.structural_supports)) continue;
    read(observed, frameIndex);
    const bounds = encloseReturnRegions(transfer.member.bbox, scene.structural_supports.map(support => support.bbox));
    return { resolutionCompletion: { frameIndex, bounds },
      resolutionObservation: { schema: 'sic.support-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
        kind: 'placed', member: transfer.member, configuration: observed.configuration, target: observed.target, frameIndex },
      reviewEvidence: `The winning animation shows all ${stack.length} pieces stacked from widest to narrowest on the marked support.` };
  }
  return { reviewEvidence: `The last transfer was planned to place the remaining piece on marked support ${scene.target + 1}. The complete stack remains unverified in the animation.` };
}

export function createSicSupportTransfer(policy: OrderedSupportPolicy): NativeFamily<TransferProposal> {
  let vacancy: Vacancy | undefined;
  let selection: { source: string; ref: string } | undefined;
  let refused: string[] = [];
  let repairs: PendingRepairs | null = null;
  let witnessed: { epoch: number; ref: string } | null = null;

  async function check(proposal: TransferProposal, index: number, rows: NativeRows, read?: (current: OrderedSupportScene) => void) {
    if (index === 0) return orderedSupportSelectionMatches(proposal.before, rows, proposal.transfer);
    const current = await measureOrderedSupportScene(rows);
    if (current) read?.(current);
    return !!current && current.target === proposal.scene.target && same(current.configuration, proposal.transfer.expected)
      && same(current.structural_supports, proposal.scene.structural_supports);
  }

  return {
    id: supportTransferId,
    async propose(observation, rows, _inputs, remaining, execution) {
      if (!policy.enabled || remaining < 2 || !observation.available_action_refs.includes(policy.point_action)) return null;
      const scene = await measureOrderedSupportScene(rows);
      if (!scene || execution?.signal?.aborted) return null;
      const ref = observation.observation_ref;
      const key = v6Canonical([observation.level_epoch, scene.configuration, scene.target, scene.structural_supports]);
      if (refused.includes(key)) return null;
      const resources = stackQuestions(ref, scene.configuration);
      const priority = supportPriority(ref, resources, scene.configuration, scene.target);
      const traversalOrders = declaredSupportOrders(scene.configuration.length, scene.target, policy.traversal_orders);
      const depthBound = Math.min(policy.maximum_transfer_depth, Math.floor(remaining / 2));
      const result = resolveStrategyGraph({ graph, mode: 'active',
        facts: { referenceBound: { value: true, evidence: [ref] } },
        planners: { [strategy]: () => planSupportTransfers({
          configuration: { support_extents: scene.configuration }, endpoint_support_index: scene.target,
          traversal_orders: traversalOrders,
          maximum_state_expansions: policy.maximum_state_expansions, maximum_transfer_depth: depthBound,
        }, priority).witnesses[0] ?? null },
      });
      const step = result.selected?.plan.steps[0];
      if (!step) return null;
      const source = step.source_support_index, destination = step.destination_support_index;
      const member = await measureSupportBand(rows, scene, source, step.extent);
      if (!member) return null;
      const expected = scene.configuration.map(stack => [...stack]);
      const extent = expected[source]!.pop();
      if (extent === undefined || extent !== conservedWidth(resources, source)) return null;
      expected[destination]!.push(extent);
      const actions: NativeCommand[] = [source, destination].map(index => {
        const [y, x] = scene.geometry.supports[index]!.point;
        return { action_ref: policy.point_action, data: { x, y } };
      });
      const label = 'Move the exposed member toward the support indicated by the reference';
      const transfers = result.selected!.plan.steps;
      const pending = dueRepairs(repairs, ref, stackGoal(scene.target, scene.configuration));
      const problem = stackCorrection(ref, scene.configuration, scene.target, transfers, remaining, !!pending.length);
      const correction = problem && scene.configuration[scene.target]!.length ? forecastCorrection(problem) : undefined;
      const resumed = problem && pending.length ? resumeRepairs(repairs, problem) : undefined;
      if (problem === null || correction === null || (pending.length && !resumed)) return null;
      // To receive a width, every narrower member above its intended position must leave first.
      const intermediate = problem ? intermediateAccess(problem, correction,
        new Map(problem.required.map((width, i) => [width, problem.required.slice(i)])), pending, actions.length) : undefined;
      if (intermediate === null) return null;
      const replacement = planReplacement(ref, observation.level_epoch, scene.configuration, scene.target, priority, transfers);
      const reception = receiveAt(vacancy, observation.level_epoch, ref, scene.configuration,
        scene.target, step, observedCommandKey(actions[1]!));
      const proof = [...new Set([ref, ...(reception ? [...reception.use.refs, reception.open.selection] : []), ...(witnessed?.epoch === observation.level_epoch ? [witnessed.ref] : []),
        ...(resumed?.evidence ?? [])])];
      const rules = new Set<Coherence>(['C04']);
      if (replacement) { rules.add('C06'); rules.add('C19'); }
      if (correction) rules.add('C27');
      if (intermediate?.offers.length) { rules.add('C21'); rules.add('C28'); }
      if (resumed?.uses.length) rules.add('C28');
      if (intermediate?.trials.length || reception) rules.add('C09');
      if (reception) rules.add('C24');
      const phases = phasePlan(supportTransferId, ref, reception?.open.plan.source ?? ref, proof, actions, [
        { phase: 'selection', rules: ['C04'], question: 'exposed_member' },
        { phase: replacement || intermediate?.offers.length ? 'preparation' : 'intervention',
          rules: [...rules], question: replacement ? 'vacate_contact' : reception ? 'receive_replacement' : 'transfer_order' },
      ]);
      const goal = { kind: 'reproduce_ordered_support_configuration', scope: ref.split(':revision:', 1)[0]!,
        subjects: [scene.geometry.supports[scene.target]!.support_ref], parentObjective: objective,
        satisfactionContract: 'official_progress_after_attested_ordered_transfers' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
      const id = `support:${need.id}`;
      const width = member.bbox[2] - member.bbox[0] + 1;
      const receiving = scene.configuration[destination]!.at(-1);
      const placement = receiving === undefined ? `support ${destination + 1} is empty`
        : `the exposed piece on support ${destination + 1} is wider (${receiving} pixels)`;
      const nextTransfer = transfers[1];
      const freesNext = nextTransfer?.source_support_index === source
        ? ` This exposes the ${nextTransfer.extent}-pixel piece on support ${source + 1} for the next transfer.` : '';
      const steps = await Promise.all(actions.map(async (action, index) => ({
        action, expected_after: index === 0 ? { selection: 'visible_member_selected' } : { configuration: expected },
        resolutionExplanation: {
          choice: supportChoiceRationale({ selection: index === 0, source, destination, target: scene.target, extent: width,
            memberInk: member.value,
            ...(reception ? { earlierTransfer: { from: reception.open.plan.target,
              to: reception.open.plan.destination, width: reception.open.plan.outgoing,
              receiver: reception.open.plan.load, incoming: reception.open.plan.incoming } } : {}),
            supportPoints: scene.geometry.supports.map(support => [support.point[1], support.point[0]] as const),
            receiving: receiving ?? null, nextExposed: nextTransfer?.source_support_index === source ? nextTransfer.extent : null,
            configuration: scene.configuration, expected, route: transfers,
            traversalOrder: result.selected!.plan.traversal_order_ordinal,
            traversalOrders, stateBound: policy.maximum_state_expansions, depthBound,
            known: witnessed?.epoch === observation.level_epoch,
          }, proof),
          why: `The exposed piece is ${width} pixels wide and ${placement}.${freesNext}`,
          expected: index === 0 ? `Select the exposed member on support ${source + 1}.`
            : `Find the selected member on support ${destination + 1}, with the resulting order of all stacks matching the forecast.`,
        },
        point_binding: await ObservedInputDomain.makeLocusWitness(observation, rows, [action.data.x!, action.data.y!],
          { reason: label, evidence: proof }),
      })));
      return { status: 'proposed', kind: supportTransferId, actions, steps, resources,
        ...(phases ? { phasePlan: phases } : {}), ...(replacement ? { replacement } : {}), ...(reception ? { reception } : {}),
        expanded: result.selected!.plan.expanded_state_count,
        ...(intermediate && (intermediate.offers.length || intermediate.trials.length) ? { intermediate } : {}), ...(correction ? { correction } : {}), ...(resumed ? { repairs: resumed.uses } : {}), ...(priority ? { priority } : {}), key, scene, before: rows, needId: need.id,
        transfer: { source, destination, member, expected, remaining: transfers.length },
        support_plan: { member, destination: scene.structural_supports[destination], scene: { target: scene.target } },
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        question: { reason: label, hypothesis_refs: proof }, route_refs: proof,
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          evidence: proof, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      const admitted = proposal.binding?.level_epoch === observation.level_epoch && (index === 0
        ? proposal.binding?.observation_ref === observation.observation_ref
        : index === 1 && orderedSupportSelectionMatches(proposal.before, packet.frame_rows, proposal.transfer));
      return { admitted, reason: admitted ? 'ordered_member_and_receiver_verified' : 'transfer_selection_unconfirmed' };
    },
    async after(proposal, index, before, after, _old, rows) {
      if (before.level_epoch !== after.level_epoch || before.state !== after.state || before.levels_completed !== after.levels_completed) {
        return { matched: null, seal_prefix: true, reason: 'official_boundary',
          ...(after.levels_completed > before.levels_completed ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      let preserved = true;
      const measured = await check(proposal, index, rows, current => {
        if (proposal.correction) preserved = !!reviewCorrection(proposal.correction, index + 1, {
          source: after.observation_ref, goal: stackGoal(current.target, current.configuration),
          present: current.configuration[current.target]!.map(String) })?.matched;
      });
      const matched = measured && preserved;
      // The prefix remains open on selection. Publish that measurement here,
      // before the placement can be admitted and independently of its result.
      return { matched, seal_prefix: !matched || index === 1, reason: index === 0 ? 'check_transfer_selection' : 'check_ordered_transfer',
        ...(matched && index === 0 ? { resolutionObservation: { schema: 'sic.support-return.v1', kind: 'selected',
          beforeRef: before.observation_ref, afterRef: after.observation_ref, member: proposal.transfer.member } } : {}) };
    },
    async record(before, after, _command, _old, rows, proposal, index, frames) {
      const boundary = before.level_epoch !== after.level_epoch || before.state !== after.state
        || after.levels_completed !== before.levels_completed;
      const account = (change: RepairEvidence['change']) => {
        if (!repairs && !proposal.correction?.gaps.length) return;
        repairs = observeRepairs(repairs, { before: before.observation_ref, after: after.observation_ref,
          goal: stackGoal(proposal.scene.target, proposal.scene.configuration),
          command: observedCommandKey(_command), intermediate: proposal.intermediate, boundary, change }, proposal.correction, index + 1).next;
      };
      const prior = proposal.scene.configuration[proposal.scene.target]!.map(String);
      const selected = selection;
      selection = undefined;
      vacancy = undefined;
      if (boundary) {
        let change: RepairEvidence['change'] = null;
        const completion = after.levels_completed > before.levels_completed
          ? await observeCompletedStack(proposal, index, before, after, rows, frames ?? [], (last, frame) => {
            change = { prior, present: last.configuration[last.target]!.map(String), frame };
          }) : undefined;
        account(change);
        return { events: [], ...completion };
      }
      let sameSupports = false;
      const measured: { configuration?: OrderedSupportScene['configuration']; target?: number } = {};
      const matched = await check(proposal, index, rows, current => {
        measured.configuration = current.configuration;
        measured.target = current.target;
        sameSupports = same(current.structural_supports, proposal.scene.structural_supports);
      });
      account(!matched ? null : index === 0 ? 'selection'
        : { prior, present: measured.configuration![proposal.scene.target]!.map(String) });
      if (!matched && !refused.includes(proposal.key)) refused = [...refused.slice(-31), proposal.key];
      if (matched && index === 1) witnessed = { epoch: after.level_epoch, ref: after.observation_ref };
      const source = proposal.binding?.observation_ref;
      const ref = after.observation_ref;
      if (index === 0 && matched && (proposal.replacement || proposal.reception) && source === before.observation_ref)
        selection = { source, ref };
      const paired = index === 1 && selected && selected.source === source && selected.ref === before.observation_ref;
      if (paired && proposal.replacement && matched)
        vacancy = releasedPlace(proposal.replacement, after.level_epoch, selected.ref, ref,
          observedCommandKey(_command), measured.configuration!, measured.target!);
      const handover = paired && proposal.reception && proposal.reception.use.input === observedCommandKey(_command)
        ? observedReplacement(proposal.reception, after.level_epoch, selected.ref, ref,
          sameSupports ? { configuration: measured.configuration!, target: measured.target! } : undefined)
        : undefined;
      return { events: handover ? [handover] : [], ...(matched && index === 1 ? { resolutionObservation: { schema: 'sic.support-return.v1',
        ...(handover ? { handover } : {}),
        beforeRef: before.observation_ref, afterRef: after.observation_ref, member: proposal.transfer.member,
        kind: 'placed', ...measured } } : {}) };
    },
    state: () => ({ refused, witnessed, ...(repairs ? { repairs } : {}),
      ...(selection ? { selection } : {}), ...(vacancy ? { vacancy } : {}) }),
    restore(state: NativeRecord) {
      selection = structuredClone(state.selection as typeof selection);
      vacancy = structuredClone(state.vacancy as typeof vacancy);
      refused = structuredClone(state.refused as string[]);
      witnessed = structuredClone(state.witnessed as typeof witnessed);
      repairs = structuredClone((state.repairs as PendingRepairs | undefined) ?? null);
    },
  };
}
