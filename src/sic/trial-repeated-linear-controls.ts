import { measureLineReturn } from './repeated-line-return.ts';
import { repeatedLinearChoiceRationale } from './choice-repeated-linear-rationale.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { explainInputChoice } from './observed-command-explanation.ts';
import { observedCommandFrontier, observedCommandState, rememberCommandReturn, type ObservedCommandChoice, type ObservedCommandGraph } from './observed-command-frontier.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { observedRepeatedInputChange } from './repeated-input-targets.ts';
import { observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';

export const trialRepeatedLinearControlsId = 'sic_trial_repeated_linear_controls';
export const trialRepeatedLinearControlsStrategies = {
  P05: 'Test one of the repeated linear elements as a click target',
  P07: 'Follow an observed return to an untested linear element',
};

type Target = { key: string; point: NativePoint; box: NativeBox; length: number };
type State = { epoch: number; tested: number; transitions: ObservedCommandGraph; options: Record<string, string[]> };
type Proposal = NativeProposal & { source: string; target: Target; comparableSites: NativeBox[]; keys: string[]; needId: string; expected?: string };
const initialize = (epoch: number): State => ({ epoch, tested: 0, transitions: {}, options: {} });
const lineCenter = ([left, top, right, bottom]: NativeBox): NativePoint =>
  [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];

function repeatedTargets(rows: NativeRows): Target[] {
  const byLength = new Map<number, Target[]>();
  for (const { bbox: box } of geometricComponents(rows)) {
    const [left, top, right, bottom] = box;
    const width = right - left + 1, height = bottom - top + 1;
    const length = Math.max(width, height);
    const axisLength = width > height ? rows[0]!.length : rows.length;
    if (Math.min(width, height) !== 1 || length < 2 || length * 2 >= axisLength) continue;
    const point = lineCenter(box);
    const key = point.join(',');
    const group = byLength.get(length);
    if (group) group.push({ key, point, box, length });
    else byLength.set(length, [{ key, point, box, length }]);
  }
  return [...byLength.values()].filter(group => group.length > 1).flat();
}

export function createSicTrialRepeatedLinearControls(): NativeFamily<Proposal> {
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: trialRepeatedLinearControlsId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const available = observation.available_action_refs;
      if (!available.includes('ACTION6') || available.some(action => /^ACTION[1-5]$/.test(action))) return null;
      const local = state?.epoch === observation.level_epoch ? state : initialize(observation.level_epoch);
      const budget = Math.min(remaining, 40 - local.tested);
      if (budget < 1) return null;
      const ref = observation.observation_ref, source = observedCommandState(observation);
      const targets = repeatedTargets(rows), keys = targets.map(target => target.key);
      let choice: ObservedCommandChoice | undefined;
      const frontier = observedCommandFrontier(local.transitions, source, keys, budget,
        position => position === source ? keys : local.options[position] ?? [], undefined, selected => { choice = selected; });
      const target = frontier && targets.find(candidate => candidate.key === frontier.action);
      if (!target) return null;

      const mode = execution?.reasoningMode ?? 'exploration';
      const routeSupported = !!frontier.first;
      const facts = { eligibleProbe: !routeSupported, routeSupported, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = routeSupported ? 'P07' : 'P05';
      if (decision?.result !== strategy) return null;
      const label = trialRepeatedLinearControlsStrategies[strategy];
      const evidence = [ref, ...(frontier.first ? [frontier.first.evidence] : [])];
      const parent = 'G_official_completion';
      const goal = { kind: 'learn_click_effect_on_repeated_elements', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['repeated_linear_elements'], parentObjective: parent, satisfactionContract: 'observe_the_current_click_effect' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = 'test-repeated-lines:' + need.id;
      const [x, y] = target.point;
      const command = { action_ref: 'ACTION6', data: { x, y } };
      const actions = [command], expected = frontier.first?.destination;
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, target.point, { reason: label, evidence });
      const comparableSites = targets.filter(peer => peer !== target && peer.length === target.length).map(peer => peer.box);
      const addressedChoice = choice && { ...choice, probe: `ACTION6:${choice.probe}`,
        alternative: choice.alternative ? `ACTION6:${choice.alternative}` : undefined,
        nearestAlternatives: choice.nearestAlternatives.map(peer => ({ ...peer, action: `ACTION6:${peer.action}` })) };
      const comparison = addressedChoice && explainInputChoice(addressedChoice, frontier.depth, null, undefined, observation.palette ?? []);
      const rationale = addressedChoice && repeatedLinearChoiceRationale(addressedChoice, frontier.depth,
        { point: target.point, box: target.box, length: target.length, comparableSites }, evidence);
      const resolutionExplanation = {
        ...comparison, purpose: label, evidence,
        boardFocus: [{ label: 'Selected repeated line', box: target.box },
          { label: 'Other repeated lines and the rest of the board', box: [0, 0, rows[0]!.length - 1, rows.length - 1] as NativeBox }],
        retainDecisionBoard: true,
        ...(rationale ? { choice: rationale } : {}),
        why: routeSupported ? comparison?.why ?? 'A measured click reaches an arrangement with an untested line.'
          : ['Several visible lines have the same length.', comparison?.why].filter(Boolean).join(' '),
        expected: routeSupported ? 'Check whether the previous change repeats before testing the next line.'
          : 'Check whether the clicked line changes and whether other lines of the same length respond or the board changes elsewhere.',
      };
      return {
        status: 'proposed', kind: trialRepeatedLinearControlsId, source, target, comparableSites, keys, actions, needId: need.id,
        ...(expected ? { expected } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action: command, expected_after: null, point_binding: witness, resolutionExplanation }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: { ...facts, repeatedLinearTargets: targets.length } },
        sicSituationCard: { strategy, need: 'Find which repeated elements respond to a click', situation: label, mode,
          evidence, agenda: [], triggerCard: decision.receipt.workflow, addressedRegion: target.box },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'linear_target_bound' : 'linear_target_context_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const destination = observedCommandState(after);
      const matched = proposal.expected ? proposal.expected === destination : null;
      const reason = matched === false ? 'previous_click_return_contradicted'
        : destination === proposal.source ? 'click_left_interface_unchanged' : 'click_changed_interface';
      const observed = !proposal.expected && before.level_epoch === after.level_epoch && before.state === after.state
        ? observedRepeatedInputChange(first, second, proposal.target.box, proposal.comparableSites ?? [], 'lines of the same length',
          box => boardPixelLocation(...lineCenter(box)))?.observed : undefined;
      return { matched, seal_prefix: true, reason, ...(observed ? { observed } : {}) };
    },
    record(before, after, _command, first, second, proposal, _index, frames) {
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const local = state?.epoch === before.level_epoch ? state : initialize(before.level_epoch);
      local.tested++;
      local.options[proposal.source] = proposal.keys;
      rememberCommandReturn(local.transitions, proposal.source, observedCommandState(after), proposal.target.key, after.observation_ref);
      state = local;
      const focus = [{ label: 'Selected repeated line', box: proposal.target.box },
        { label: 'Other repeated lines and the rest of the board', box: [0, 0, first[0]!.length - 1, first.length - 1] as NativeBox }];
      const animation = observedTrackedRegions(frames ?? [], second, focus) ?? observedSettledRegions(first, second, focus);
      const resolutionObservation = !proposal.expected && measureLineReturn(first, second,
        { ...proposal.target, comparableSites: proposal.comparableSites }, before.observation_ref, after.observation_ref);
      return { events: [], ...(animation ? { resolutionAnimation: animation } : {}),
        ...(resolutionObservation ? { resolutionObservation } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}

