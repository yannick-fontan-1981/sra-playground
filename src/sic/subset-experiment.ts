import { measureSubsetScene, subsetFeedback } from '../logos-engine/v6-subset-diagnosis.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord } from '../logos-engine/v6-native-types.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { sicNeedId } from './need-identity.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';

export const subsetExperimentId = 'sic_subset_experiment';
const objective = 'G_official_completion';
const labels = {
  separate_candidates: 'Test a group that separates the remaining explanations',
  learn_group_control: 'Learn what a control linked to a visible group does',
  access_smaller_group: 'Check a control that could expose a smaller group',
  confirm_candidate: 'Test one remaining candidate directly',
};
type Strategy = keyof typeof labels;
const order: Strategy[] = ['separate_candidates', 'learn_group_control', 'access_smaller_group', 'confirm_candidate'];
const graph = compileStrategyGraph<Strategy, Strategy>({
  id: 'locate_influential_member', version: 1, order: 'FALLBACK', priorities: order,
  strategies: Object.fromEntries(order.map(id => [id, [{ fact: id, expected: true, label: labels[id] }]])) as
    Record<Strategy, [{ fact: Strategy; expected: true; label: string }]>,
}, order);
type Scene = { boxes: NativeBox[]; focus: number[]; universe_ref: string; scope_members: Record<string, number[]>;
  controls: { color: string; bbox: NativeBox; shape: readonly [number, number, unknown]; area: number }[] };
type Choice = { point: NativePoint; shape?: string; group: number[] };
type State = { epoch: number; universe: string; possible: number[]; tried: string[]; press: Record<string, string>; navigation: Record<string, string>;
  posteriorRef?: string | null };
type SubsetProposal = NativeProposal & { choice: Choice; domain: State; key: string };
const empty: State = { epoch: 0, universe: '', possible: [], tried: [], press: {}, navigation: {} };
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const attempt = (focus: readonly number[], point: NativePoint) => JSON.stringify([focus, point]);
const site = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;

export function createSicSubsetExperiment(): NativeFamily<SubsetProposal> {
  let memory = structuredClone(empty);
  function domain(observation: NativeObservation, scene: Scene): State {
    if (memory.epoch === observation.level_epoch && memory.universe === scene.universe_ref) return memory;
    return { ...memory, epoch: observation.level_epoch, universe: scene.universe_ref,
      possible: scene.boxes.map((_, i) => i), tried: [], posteriorRef: null };
  }
  return {
    id: subsetExperimentId,
    async propose(observation, rows, _inputs, remaining) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const scene = measureSubsetScene(rows) as Scene | null;
      if (!scene) return null;
      const current = domain(observation, scene);
      const ref = observation.observation_ref;
      const candidates = scene.controls.flatMap(control => {
        const point = center(control.bbox), shape = JSON.stringify(control.shape), group = scene.scope_members[control.color] ?? [];
        const overlap = current.possible.filter(member => group.includes(member)).length;
        return overlap && !current.tried.includes(attempt(scene.focus, point))
          ? [{ point, shape, group, overlap, markPixels: control.area, markColumns: control.shape[0], density: control.area / control.shape[0] }] : [];
      });
      const distinct = candidates.filter(offer => offer.overlap < current.possible.length);
      const imbalance = (overlap: number) => Math.max(overlap, current.possible.length - overlap);
      const [split, otherSplit] = distinct.filter(offer => Object.hasOwn(current.press, offer.shape))
        .sort((a, b) => imbalance(a.overlap) - imbalance(b.overlap));
      const [trial, otherTrial] = !Object.keys(current.press).length ? distinct.filter(offer => !Object.hasOwn(current.navigation, offer.shape))
        .sort((a, b) => b.density - a.density) : [];
      const [access, otherAccess] = current.possible.length > 2 ? candidates.filter(offer => !Object.hasOwn(current.press, offer.shape)) : [];
      const [single, otherSingle] = current.possible.map(member => ({ point: center(scene.boxes[member]!), group: [member] }))
        .filter(offer => !current.tried.includes(attempt(scene.focus, offer.point)));
      const offers: Record<Strategy, Choice | undefined> = {
        separate_candidates: split, learn_group_control: trial, access_smaller_group: access, confirm_candidate: single,
      };
      const facts = Object.fromEntries(order.map(id => [id, { value: !!offers[id], evidence: [ref] as const }]));
      const planners = Object.fromEntries(order.map(id => [id, () => offers[id] ?? null])) as Record<Strategy, () => Choice | null>;
      const { selected } = resolveStrategyGraph({ graph, mode: 'active', facts, planners });
      if (!selected) return null;
      const { id: strategy, plan: choice } = selected, [x, y] = choice.point;
      const label = labels[strategy], command = { action_ref: 'ACTION6', data: { x, y } };
      const prior = choice.shape && (current.press[choice.shape] ?? current.navigation[choice.shape]);
      const proof = [...new Set([ref, ...(prior ? [prior] : []), ...(current.posteriorRef ? [current.posteriorRef] : [])])];
      const inside = current.possible.filter(member => choice.group.includes(member)).length;
      const outside = current.possible.length - inside;
      const other = { separate_candidates: otherSplit, learn_group_control: otherTrial,
        access_smaller_group: otherAccess, confirm_candidate: otherSingle }[strategy];
      let alternatives;
      if (other) {
        const tie = 'The two options rank equally, so the earlier one in the test order is tried first.';
        const reason = strategy === 'separate_candidates' && otherSplit && imbalance(inside) < imbalance(otherSplit.overlap)
          ? `The other group can leave ${imbalance(otherSplit.overlap)} candidates, compared with ${imbalance(inside)} for this group.`
          : strategy === 'learn_group_control' && trial && otherTrial && trial.density > otherTrial.density
            ? `The chosen mark has ${trial.markPixels} filled pixels over ${trial.markColumns} columns. The other has ${otherTrial.markPixels} over ${otherTrial.markColumns} columns. SIC tests the denser mark first.`
            : tie;
        alternatives = [{ id: `Test ${site(other.point)}`, applicability: 'applicable', result: 'lower_priority', reason }];
      }
      const reasons = {
        separate_candidates: {
          why: `The control tests a known group with ${inside} candidates inside and ${outside} outside. Either outcome leaves at most ${Math.max(inside, outside)} candidates, the tightest bound from the available group tests.`,
          expected: 'Under the one-candidate hypothesis, a broad response keeps the candidates inside this group. A local response keeps those outside it. Only a classified response can narrow the list.',
        },
        learn_group_control: {
          why: `The control covers ${inside} of ${current.possible.length} candidates. Its mark has the most filled pixels per column among the untested controls that divide the candidates.`,
          expected: 'A broad or local animation would show a group test. A change in which group is visible would show a navigation control. An unchanged return leaves the role open.',
        },
        access_smaller_group: {
          why: prior ? 'This kind of control previously changed which group was visible. A narrower group could make a more informative test possible.'
            : 'A group test needs a verified control that splits the remaining candidates. SIC tries the first eligible control whose testing effect is still open.',
          expected: 'Check whether a new group becomes visible and whether the candidate set needs to change.',
        },
        confirm_candidate: {
          why: current.possible.length === 1 ? `One candidate remains under the current hypothesis. Its cell at ${site(choice.point)} can now be tested directly.`
            : `The current view offers no suitable group test. The cell at ${site(choice.point)} is the first untested candidate of the ${current.possible.length} remaining.`,
          expected: `A broad response would support this candidate. A response that stays at the cell would ${current.possible.length === 1
            ? 'contradict the remaining hypothesis' : 'support looking elsewhere'}. Check whether the game records progress.`,
        },
      };
      const goal = { kind: 'identify_influential_member', scope: ref.split(':revision:', 1)[0]!, subjects: [scene.universe_ref],
        parentObjective: objective, satisfactionContract: 'observe_official_progress_after_testing_a_member' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
      const id = `subset:${need.id}`;
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point, { reason: label, evidence: proof });
      return { status: 'proposed', kind: subsetExperimentId, choice, domain: current, key: attempt(scene.focus, choice.point),
        actions: [command], steps: [{ action: command, point_binding: witness, expected_after: null,
          resolutionExplanation: { ...reasons[strategy], evidence: proof, ...(alternatives ? { alternatives } : {}) } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        question: { reason: label, hypothesis_refs: proof }, route_refs: proof,
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          evidence: proof, preconditions: {}, preserve_refs: [], actions: [command], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_scope_target_bound' : 'scope_target_changed' };
    },
    after(_proposal, _index, before, after) {
      return { matched: null, seal_prefix: true, reason: after.level_epoch !== before.level_epoch ? 'official_boundary' : 'acquire_transient_scope_feedback' };
    },
    record(before, after, _command, rows, returned, proposal, _index, frames) {
      memory = structuredClone(proposal.domain);
      memory.tried.push(proposal.key);
      const scene = measureSubsetScene(rows);
      if (!scene) return { events: [] };
      let frameIndex = -1;
      const feedback = subsetFeedback(rows, frames.length ? frames : [returned], scene, index => { frameIndex = index; });
      const { shape } = proposal.choice;
      if (feedback?.status === 'sealed_scope_feedback') {
        if (shape) memory.press[shape] = after.observation_ref;
        const observed = new Set<number>(feedback.tested);
        const previousCount = memory.possible.length;
        const remaining = memory.possible.filter(member => observed.has(member) === (feedback.label === 'GLOBAL'));
        if (remaining.length) {
          memory.possible = remaining;
          memory.posteriorRef = after.observation_ref;
        }
        const response = feedback.label === 'GLOBAL' ? 'The animation spread from the tested group across the board.'
          : 'The animation stayed within the tested group.';
        const result = remaining.length ? `Under the one-candidate explanation, ${remaining.length} of ${previousCount} candidates ${remaining.length === 1 ? 'remains' : 'remain'} ${feedback.label === 'GLOBAL' ? 'inside' : 'outside'} the tested group.`
          : 'The response contradicts every remaining candidate under the one-candidate explanation. SIC keeps the previous set for another test.';
        const [first, ...others] = scene.boxes as NativeBox[];
        const animation = first && frames[frameIndex] ? { frameIndex, bounds: encloseReturnRegions(first, others) } : null;
        let onset = -1;
        const [selected] = proposal.choice.group;
        if (animation && after.levels_completed === before.levels_completed + 1 && feedback.label === 'GLOBAL'
          && !shape && proposal.choice.group.length === 1 && observed.size === 1 && observed.has(selected!)) {
          const visible = new Set(publicCompletionFrames(before, after, returned, frames));
          if (visible.has(frames[frameIndex]!)) onset = frames.findIndex((frame, index) => {
            if (index >= frameIndex || !visible.has(frame)) return false;
            const start = subsetFeedback(rows, [frame], scene);
            return start?.label === 'LOCAL' && start.tested.length === 1 && start.tested[0] === selected;
          });
        }
        const resolutionCompletion = animation && onset >= 0 ? { ...animation, beforeFrameIndex: onset } : undefined;
        const measured = resolutionCompletion
          ? `The clicked cell changes first in frame ${onset + 1}. By frame ${frameIndex + 1}, all ${scene.boxes.length} cells have responded.`
          : response;
        return { events: [{ kind: 'sic_observed_scope_feedback', result: feedback.label, tested: observed.size,
          candidates: memory.possible.length, modelRefuted: !remaining.length, observation: after.observation_ref }],
          reviewEvidence: `${measured} ${result}`, ...(resolutionCompletion ? { resolutionCompletion }
            : animation ? { resolutionAnimation: animation } : {}) };
      }
      const next = measureSubsetScene(returned);
      if (shape && next && next.universe_ref === scene.universe_ref && JSON.stringify(next.focus) !== JSON.stringify(scene.focus)) {
        memory.navigation[shape] = after.observation_ref;
        const visible = new Set(scene.focus);
        const newCells = next.focus.filter((cell: number) => !visible.has(cell)).length;
        const change = newCells ? `The visible group now contains ${next.focus.length} cells, with ${newCells} newly visible.`
          : `The click narrowed the visible group from ${scene.focus.length} to ${next.focus.length} cells.`;
        return { events: [], reviewEvidence: `${change} The candidate set stayed the same.` };
      }
      return { events: [] };
    },
    state: () => ({ ...memory }),
    restore(state: NativeRecord) { memory = structuredClone(state as State); },
  };
}
