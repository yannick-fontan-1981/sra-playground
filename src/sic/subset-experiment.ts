import { measureSubsetScene, subsetFeedback } from '../logos-engine/v6-subset-diagnosis.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBoardFocus, NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { sicNeedId } from './need-identity.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { compareSearchAccess, updateSearchEvidence, type SearchEvidence } from './inner-voice-information.ts';
import { assessHypothesisPartition } from './discriminating-experiment.ts';
import { predictExperiment, compareExperiments, judgeExperiment, type ExperimentProjection } from './inner-voice-experiment-comparison.ts';
import { scopeAttempt, scopeQuestion } from './functional-memory.ts';
import { exhaustedGroupTests } from './group-test-exhaustion.ts';
import { describeUnresolvedScopeReturn } from './observed-group-effects.ts';
import { scopeChoiceRationale, scopeOptionFacts, type ScopeChoiceBasis } from './choice-scope-rationale.ts';
import type { SubsetExperimentReturn } from './subset-experiment-clarity.ts';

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
type Choice = { point: NativePoint; shape?: string; group: number[]; markPixels?: number; markColumns?: number; density?: number };
type State = { epoch: number; universe: string; possible: number[]; tried: string[]; press: Record<string, string>; navigation: Record<string, string>;
  individual?: SearchEvidence; posteriorRef?: string | null; lastAttemptRef?: string | null;
  narrowing?: { previousCount: number; response: 'LOCAL' | 'GLOBAL' } | null };
type SubsetProposal = NativeProposal & { choice: Choice; domain: State; key: string; projection?: ExperimentProjection;
  sicLocalDecision: { strategy: Strategy } & NativeRecord };
const empty: State = { epoch: 0, universe: '', possible: [], tried: [], press: {}, navigation: {} };
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const site = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const cells = (count: number) => `${count} ${count === 1 ? 'cell' : 'cells'}`;

function finding(verdict: NonNullable<NativeRecordResult['resolutionFinding']>['verdict'], observed: string) {
  return { reviewEvidence: observed, resolutionFinding: { verdict, observed } };
}

export function createSicSubsetExperiment(): NativeFamily<SubsetProposal> {
  let memory = structuredClone(empty);
  let exhausted: ReturnType<typeof exhaustedGroupTests> = null;
  function domain(observation: NativeObservation, scene: Scene): State {
    if (memory.epoch === observation.level_epoch && memory.universe === scene.universe_ref) return memory;
    return { ...memory, epoch: observation.level_epoch, universe: scene.universe_ref,
      possible: scene.boxes.map((_, i) => i), tried: [], posteriorRef: null, lastAttemptRef: null, narrowing: null };
  }
  return {
    id: subsetExperimentId,
    unacquiredInquiryWitness(proposal, observation) {
      const d = proposal.domain;
      if (proposal.binding?.observation_ref !== observation.observation_ref || !d || d.tried.length ||
          d.posteriorRef || Object.keys(d.press).length || Object.keys(d.navigation).length ||
          d.individual?.confirmed || d.individual?.excluded) return null;
      return { status: 'unacquired_exploration', observation_ref: observation.observation_ref,
        evidence_refs: [], question: proposal.sicLocalDecision.strategy };
    },
    currentProposalRefusal: observation => exhausted?.observation_ref === observation.observation_ref ? exhausted : null,
    async propose(observation, rows, _inputs, remaining, execution) {
      exhausted = null;
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const scene = measureSubsetScene(rows) as Scene | null;
      if (!scene) return null;
      const current = domain(observation, scene);
      const ref = observation.observation_ref;
      const candidates = scene.controls.flatMap(control => {
        const point = center(control.bbox), shape = JSON.stringify(control.shape), group = scene.scope_members[control.color] ?? [];
        const overlap = current.possible.filter(member => group.includes(member)).length;
        return overlap && !current.tried.includes(scopeAttempt(scene.focus, point))
          && !current.tried.includes(scopeAttempt(scene.focus, point, group))
          ? [{ point, shape, group, overlap, markPixels: control.area, markColumns: control.shape[0], density: control.area / control.shape[0] }] : [];
      });
      const commandId = (c: Choice) => 'ACTION6:' + c.point.join(',');
      const available = candidates.map(commandId);
      const trials = new Map<Choice, ExperimentProjection>();
      const distinct = candidates.filter(offer => {
        const members = new Set(offer.group);
        const press = current.press[offer.shape], navigation = current.navigation[offer.shape];
        // The effect here is preservation of the set of sites in focus.
        // Only the transient propagation can separate the member hypotheses.
        const trial = predictExperiment({
          source: ref, goal: JSON.stringify(['focus', scene.universe_ref, scene.focus]),
          horizon: 1, models: current.possible, available,
        }, {
          action: commandId(offer),
          response: { role: 'propagation', measured: [
            ...(press ? [{role:'propagation', source:press}] : []),
            ...(navigation ? [{role:'navigation', source:navigation}] : []),
          ] },
          effects: current.possible.map(() => [1]),
          readings: current.possible.map(member => [Number(members.has(member))]),
        });
        if (trial) trials.set(offer,trial);
        return !!trial?.contrast;
      });
      const worstRemaining = (overlap: number) =>
        assessHypothesisPartition([overlap, current.possible.length - overlap])!.remaining;
      const rankedSplits = distinct.filter(offer => trials.get(offer)?.access === 'measured')
        .sort((a, b) => trials.get(a)!.remaining! - trials.get(b)!.remaining!);
      const [split, otherSplit] = rankedSplits;
      const rankedTrials = !Object.keys(current.press).length ? distinct.filter(offer => !Object.hasOwn(current.navigation, offer.shape))
        .sort((a, b) => b.density - a.density) : [];
      const [trial, otherTrial] = rankedTrials;
      const rankedAccess = current.possible.length > 2 ? candidates.filter(offer => !Object.hasOwn(current.press, offer.shape)) : [];
      const [access, otherAccess] = rankedAccess;
      const rankedSingles = current.possible.map(member => ({ point: center(scene.boxes[member]!), group: [member] }))
        .filter(offer => !current.tried.includes(scopeAttempt(scene.focus, offer.point)));
      const [single, otherSingle] = rankedSingles;
      // Compare only the access we would actually take. A new view is a
      // preparation, and the model still requires one final cell click.
      const decide = (split: Choice|undefined, trial: Choice|undefined) => {
        const search = !split && !trial && access && access.overlap === current.possible.length
          ? compareSearchAccess({ worlds: current.possible.length, available: rankedSingles.length,
            preparation: 1, outcomes: 2, evidence: current.individual, access: current.navigation[access.shape], now: ref })
          : undefined;
        const direct = search?.coverage.dominates;
        const offers: Record<Strategy, Choice | undefined> = {
          separate_candidates: split, learn_group_control: trial, access_smaller_group: direct ? undefined : access, confirm_candidate: single,
        };
        const facts = Object.fromEntries(order.map(id => [id, { value: !!offers[id], evidence: [ref] as const }]));
        const planners = Object.fromEntries(order.map(id => [id, () => offers[id] ?? null])) as Record<Strategy, () => Choice | null>;
        const { selected } = resolveStrategyGraph({ graph, mode: 'active', facts, planners });
        return { selected, search };
      };
      const { selected, search } = decide(split,trial);
      if (!selected) {
        exhausted = exhaustedGroupTests(observation, current.tried.length, current.possible.length, current.lastAttemptRef);
        return null;
      }
      const { id: strategy, plan: choice } = selected, [x, y] = choice.point;
      const label = labels[strategy], command = { action_ref: 'ACTION6', data: { x, y } };
      const prior = choice.shape && (current.press[choice.shape] ?? current.navigation[choice.shape]);
      const proof = [...new Set([ref, ...(search ? Object.values(search.sources) : []), ...(prior ? [prior] : []), ...(current.posteriorRef ? [current.posteriorRef] : [])])];
      const narrowing = current.posteriorRef === current.lastAttemptRef ? current.narrowing : null;
      const narrowingRef = narrowing && current.posteriorRef;
      const response = narrowing?.response === 'GLOBAL' ? 'spread across the board' : 'stayed within the responding group';
      const revision = strategy === 'confirm_candidate' && current.possible.length === 1 && narrowing && narrowingRef
        ? { observationRef: narrowingRef,
          explanation: `The previous animation ${response}. Under the current rule, only one of the ${narrowing.previousCount} possible answers remains.`,
          openQuestion: 'Will that cell trigger a board-wide response when tested directly?' }
        : undefined;
      const inside = current.possible.filter(member => choice.group.includes(member)).length;
      const outside = current.possible.length - inside;
      const other = { separate_candidates: otherSplit, learn_group_control: otherTrial,
        access_smaller_group: otherAccess, confirm_candidate: otherSingle }[strategy];
      let alternatives;
      if (other) {
        const tie = 'The two options rank equally, so the earlier one in the test order is tried first.';
        const reason = strategy === 'confirm_candidate' ? 'Both cells are still possible under the current rule. SIC tests them in row order, then column order.'
          : strategy === 'separate_candidates' && otherSplit && worstRemaining(inside) < worstRemaining(otherSplit.overlap)
          ? `The other group can leave ${worstRemaining(otherSplit.overlap)} candidates, compared with ${worstRemaining(inside)} for this group.`
          : strategy === 'learn_group_control' && trial && otherTrial && trial.density > otherTrial.density
            ? `The chosen mark has ${trial.markPixels} filled pixels over ${trial.markColumns} columns. The other has ${otherTrial.markPixels} over ${otherTrial.markColumns} columns. SIC tests the denser mark first.`
            : tie;
        alternatives = [{ id: `Test ${site(other.point)}`, applicability: 'applicable', result: 'lower_priority', reason }];
      }
      const reasons = {
        separate_candidates: {
          why: `SIC has seen this kind of control test a group. This group contains ${inside} of the ${current.possible.length} possible answers. Under the current rule, this test leaves the fewest possibilities in the less favorable outcome, at most ${worstRemaining(inside)}.`,
          expected: `If one cell triggers the response across the board, that response would leave ${cells(inside)} inside this group still possible. A response limited to the group would leave ${cells(outside)} outside it still possible.`,
        },
        learn_group_control: {
          why: `SIC is looking for the cell that could trigger a response across the board. The mark at ${site(choice.point)} is linked by color to a group containing ${inside} of ${current.possible.length} possible answers. SIC tries this mark first because it has the most filled pixels per column among the untested marks linked to groups that divide the possibilities.`,
          expected: 'If the cells respond in an animation, this control can test a group. If it changes which cells are visible, it can change the view. Check which effect appears before ruling out any answers.',
        },
        access_smaller_group: {
          why: prior ? 'This kind of control previously changed which cells were visible. Showing a smaller group could expose a test that rules out more possibilities.'
            : 'A group test needs a verified control that splits the remaining candidates. SIC tries the first eligible control whose testing effect is still open.',
          expected: 'Check whether the control changes which cells are visible. A change of view alone leaves the possible answers as they were.',
        },
        confirm_candidate: {
          why: current.possible.length === 1 ? `One candidate remains under the current hypothesis. Its cell at ${site(choice.point)} can now be tested directly.`
            : `No verified group test can split these candidates in the current view. SIC tests ${site(choice.point)}, the first untested cell in row and column order.`,
          expected: 'If this is the deciding cell, its response should spread across the board. A response limited to this cell would count against it under the current rule. Check whether the game advances.',
        },
      };
      const why = narrowing && narrowingRef && !revision
        ? `The previous animation ${response}. Under the current rule, ${current.possible.length} of ${narrowing.previousCount} candidates remain. ${reasons[strategy].why}`
        : reasons[strategy].why;
      const goal = { kind: 'identify_influential_member', scope: ref.split(':revision:', 1)[0]!, subjects: [scene.universe_ref],
        parentObjective: objective, satisfactionContract: 'observe_official_progress_after_testing_a_member' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
      const id = `subset:${need.id}`;
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point, { reason: label, evidence: proof });
      const ranked: readonly Choice[] = { separate_candidates: rankedSplits, learn_group_control: rankedTrials,
        access_smaller_group: rankedAccess, confirm_candidate: rankedSingles }[strategy];
      const describe = (offer: Choice) => scopeOptionFacts({ point: offer.point, shape: offer.shape, group: offer.group,
        color: offer.shape ? Number(scene.controls.find(control => center(control.bbox).every((value, i) => value === offer.point[i]))?.color) : undefined,
        mode: !offer.shape ? 'candidate' : current.press[offer.shape] ? 'test' : current.navigation[offer.shape] ? 'navigate' : 'unmeasured',
        effectRef: offer.shape ? current.press[offer.shape] ?? current.navigation[offer.shape] : undefined,
        markPixels: offer.markPixels, markColumns: offer.markColumns, density: offer.density }, current.possible);
      const basis: ScopeChoiceBasis = strategy === 'separate_candidates' ? 'known_split' : strategy === 'learn_group_control' ? 'dense_probe'
        : strategy === 'access_smaller_group' ? prior ? 'known_navigation' : 'unknown_access'
          : current.possible.length === 1 ? 'single_candidate' : 'first_candidate';
      const compared = ranked.map(describe);
      const sourceEvidence = [...new Set([...proof, ...compared.flatMap(offer => offer.effectRef ? [offer.effectRef] : [])])];
      const projection = strategy === 'separate_candidates' || strategy === 'learn_group_control' ? trials.get(choice) : undefined;
      const contrast = projection?.contrast;
      const comparisons = projection ? distinct.flatMap(offer => {
        const comparison = compareExperiments(projection, trials.get(offer)!);
        return comparison ? [comparison] : [];
      }) : [];
      const alternate = contrast && execution?.relations ? decide(undefined,undefined).selected?.plan : undefined;
      const sourceChoice = scopeChoiceRationale({ basis, objective: 'find_global_response_member', hypothesis: 'one_member_causes_global_response', selected: describe(choice), compared,
        possible: current.possible, focus: scene.focus, totalSites: scene.boxes.length, knownSplits: rankedSplits.length,
        ...(contrast ? { contrast } : {}),
        ...(search && access ? { search: { ...search, via: describe(access) } } : {}),
        ...(narrowing && narrowingRef ? { posterior: { ...narrowing, ref: narrowingRef } } : {}) }, sourceEvidence);
      return { status: 'proposed', kind: subsetExperimentId, choice, scopeQuestion:scopeQuestion(scene,choice,rows), domain: current, key: scopeAttempt(scene.focus, choice.point, choice.shape ? choice.group : undefined),
        ...(projection ? {projection, comparisons} : {}),
        ...(execution?.relations && distinct.length ? { contrasts: [{ action:commandId(choice), available:distinct.length,
          ...(contrast ? {selected:contrast, comparison: {policy:'without_contrast' as const,
            action: alternate ? commandId(alternate) : null}} : {}) }] } : {}),
        actions: [command], steps: [{ action: command, point_binding: witness, expected_after: null,
          resolutionExplanation: { why, expected: reasons[strategy].expected, evidence: proof, choice: sourceChoice,
            ...(narrowingRef ? { primaryEvidence: narrowingRef } : {}), ...(revision ? { revision } : {}),
            ...(alternatives ? { alternatives } : {}) } }],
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
    record(before, after, command, rows, returned, proposal, _index, frames) {
      memory = structuredClone(proposal.domain);
      memory.tried.push(proposal.key);
      memory.lastAttemptRef = after.observation_ref;
      const scene = measureSubsetScene(rows);
      if (!scene) return { events: [] };
      const returnBasis = { schema: 'sic.subset-experiment-return.v1' as const,
        beforeRef: before.observation_ref, afterRef: after.observation_ref, point: proposal.choice.point,
        total: scene.boxes.length, candidatesBefore: proposal.domain.possible.length,
        completedLevel: after.levels_completed > before.levels_completed ? before.level_epoch : null };
      let frameIndex = -1;
      const feedback = subsetFeedback(rows, frames.length ? frames : [returned], scene, index => { frameIndex = index; });
      const { shape } = proposal.choice;
      const { strategy } = proposal.sicLocalDecision;
      if (feedback?.status === 'sealed_scope_feedback') {
        const observed = new Set<number>(feedback.tested);
        const matchesGroup = proposal.choice.group.length === observed.size && proposal.choice.group.every(member => observed.has(member));
        const next = measureSubsetScene(returned);
        const bound = next && next.universe_ref === scene.universe_ref && before.level_epoch === after.level_epoch;
        const preserved = bound ? JSON.stringify(next.focus) === JSON.stringify(scene.focus) : null;
        const review = proposal.projection && judgeExperiment(proposal.projection, {
          source:before.observation_ref, after:after.observation_ref, horizon:1,
          action:command.action_ref+':'+command.data.x+','+command.data.y,
          effect:preserved === null ? null : [Number(preserved)],
          reading:matchesGroup ? [Number(feedback.label==='GLOBAL')] : null,
        });
        if (shape && matchesGroup && preserved) memory.press[shape] = after.observation_ref;
        else if (shape && (!matchesGroup || preserved === false)) delete memory.press[shape];
        const previousCount = memory.possible.length;
        // A different group can still provide evidence, but only about its
        // observed members. Never apply the forecast to the intended group.
        const remaining = review?.reading ?? memory.possible.filter(member => observed.has(member) === (feedback.label === 'GLOBAL'));
        if (remaining.length) {
          memory.possible = remaining;
          memory.posteriorRef = after.observation_ref;
          memory.narrowing = remaining.length < previousCount ? { previousCount, response: feedback.label } : null;
        }
        const response = feedback.label === 'GLOBAL' ? `The animation spread from ${cells(observed.size)} to all ${scene.boxes.length} cells.`
          : observed.size === 1 ? 'The animation stayed in a single cell.' : `The animation stayed within the ${observed.size} cells that responded first.`;
        const side = feedback.label === 'GLOBAL' ? 'inside' : 'outside';
        const result = remaining.length ? `If one cell triggers a response across the board, ${remaining.length} of ${previousCount} possible answers ${remaining.length === 1 ? 'remains' : 'remain'} ${side} the group that responded first.`
          : 'The response contradicts every remaining candidate under the one-candidate explanation. SIC keeps the previous set for another test.';
        const finalCandidate = remaining.length === 1 && previousCount > 1
          ? ` The only cell still possible under that rule is at ${site(center(scene.boxes[remaining[0]!]!))}.` : '';
        const discrepancy = matchesGroup ? '' : ' The animation started in a different group from the one this click was meant to test.';
        const [first, ...others] = scene.boxes as NativeBox[];
        const animation = first && frames[frameIndex] ? { frameIndex, bounds: encloseReturnRegions(first, others) } : null;
        const startsGroup = (frame: NativeRows, index: number) => {
          if (index >= frameIndex) return false;
          const start = subsetFeedback(rows, [frame], scene);
          return start?.label === 'LOCAL' && start.tested.length === observed.size && start.tested.every((member: number) => observed.has(member));
        };
        const onset = animation && feedback.label === 'GLOBAL' ? frames.findIndex(startsGroup) : -1;
        const [selected] = proposal.choice.group;
        const finishing = animation && onset >= 0 && after.levels_completed === before.levels_completed + 1
          && !shape && proposal.choice.group.length === 1 && observed.size === 1 && observed.has(selected!);
        const visible = finishing ? new Set(publicCompletionFrames(before, after, returned, frames)) : undefined;
        const winningOnset = visible?.has(frames[frameIndex]!)
          ? frames.findIndex((frame, index) => visible.has(frame) && startsGroup(frame, index)) : -1;
        if (strategy === 'confirm_candidate') {
          const completed = after.levels_completed > before.levels_completed;
          const result = !matchesGroup || !remaining.length ? 'unresolved'
            : feedback.label === 'LOCAL' && !completed && after.level_epoch === before.level_epoch && after.state === before.state ? 'excluded'
            : winningOnset >= 0 ? 'confirmed' : 'unresolved';
          memory.individual = updateSearchEvidence(memory.individual, result, after.observation_ref);
        } else if (!remaining.length || after.levels_completed > before.levels_completed) {
          delete memory.individual;
        }
        const testedCell = scene.boxes[feedback.tested[0]!] as NativeBox;
        const outside = (scene.boxes as NativeBox[]).find((_, member) => !observed.has(member));
        const focus = [{ label: 'Example from the first responding group', box: testedCell }, ...(outside
          ? [{ label: feedback.label === 'GLOBAL' ? 'Example reached later' : 'Example outside the observed response', box: outside }] : [])];
        const resolutionCompletion = animation && winningOnset >= 0 ? { ...animation, beforeFrameIndex: winningOnset, focus } : undefined;
        const resolutionAnimation = animation ? { ...animation, comparison: 'tracked_sites' as const,
          ...(onset >= 0 ? { beforeFrameIndex: onset } : {}), focus } : undefined;
        const measured = resolutionCompletion
          ? `The clicked cell responds in frame ${winningOnset + 1}. By frame ${frameIndex + 1}, all ${scene.boxes.length} cells have responded.`
          : onset >= 0
          ? `In frame ${onset + 1}, ${cells(observed.size)} ${observed.size === 1 ? 'responds' : 'respond'}. By frame ${frameIndex + 1}, all ${scene.boxes.length} cells have responded.`
          : response;
        let verdict: 'refuted' | 'undecided' | 'supported' = 'supported';
        if (!remaining.length || (strategy === 'confirm_candidate' && matchesGroup && feedback.label === 'LOCAL')) verdict = 'refuted';
        else if (!matchesGroup || strategy === 'access_smaller_group') verdict = 'undecided';
        const resolutionObservation: SubsetExperimentReturn = { ...returnBasis, phase: 'feedback',
          candidatesAfter: memory.possible.length, feedback: { response: feedback.label, firstGroup: observed.size,
            example: center(testedCell),
            matchesChosenGroup: matchesGroup, modelRefuted: !remaining.length,
            firstFrame: resolutionCompletion ? winningOnset + 1 : animation && onset >= 0 ? onset + 1 : null,
            lastFrame: animation ? frameIndex + 1 : null,
            onlyCandidate: remaining.length === 1 ? center(scene.boxes[remaining[0]!]!) : null } };
        return { events: [{ kind: 'sic_observed_scope_feedback', result: feedback.label, tested: observed.size,
          candidates: memory.possible.length, modelRefuted: !remaining.length, observation: after.observation_ref }],
          ...(matchesGroup && remaining.length && proposal.contrasts?.[0]?.selected ? {contrastAnswer:{
            at:before.observation_ref,after:after.observation_ref,outcome:Number(feedback.label==='GLOBAL')}} : {}),
          ...(!returnBasis.completedLevel || resolutionCompletion ? { resolutionObservation } : {}), ...finding(verdict, `${measured}${discrepancy} ${result}${finalCandidate}`), ...(resolutionCompletion ? { resolutionCompletion }
            : resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (strategy === 'confirm_candidate') delete memory.individual;
      const next = measureSubsetScene(returned);
      if (shape && next && next.universe_ref === scene.universe_ref && JSON.stringify(next.focus) !== JSON.stringify(scene.focus)) {
        delete memory.press[shape];
        memory.navigation[shape] = after.observation_ref;
        const visible = new Set(scene.focus);
        const newCells = next.focus.filter((cell: number) => !visible.has(cell)).length;
        const change = newCells ? `The visible group now contains ${next.focus.length} cells, with ${newCells} newly visible.`
          : `The click narrowed the visible group from ${scene.focus.length} to ${next.focus.length} cells.`;
        const observation = `${change} This supports using this control to change the view. All ${memory.possible.length} possible answers stay in consideration.`;
        const verdict = strategy === 'separate_candidates' ? 'undecided' : 'supported';
        const viewFrame = frames.findIndex(frame => frame.length === returned.length && frame.every((row, y) =>
          row.length === returned[y]?.length && row.every((value, x) => value === returned[y]?.[x])));
        const button = scene.controls.find((control: Scene['controls'][number]) => center(control.bbox).every((value, axis) => value === proposal.choice.point[axis]));
        const animation = viewFrame >= 0 && button ? { frameIndex: viewFrame,
          bounds: encloseReturnRegions(button.bbox, scene.boxes), comparison: 'tracked_sites' as const } : undefined;
        const resolutionObservation: SubsetExperimentReturn = { ...returnBasis, phase: 'navigation',
          candidatesAfter: memory.possible.length, navigation: { visibleBefore: scene.focus.length,
            visibleAfter: next.focus.length, newlyVisible: newCells } };
        return { events: [], resolutionObservation, ...finding(verdict, observation), ...(animation ? { resolutionAnimation: animation } : {}) };
      }
      if (feedback?.status === 'partial_propagation_unknown') return { events: [], ...finding('undecided',
        'The animation spread beyond the first group and stopped short of the full board. SIC keeps the possible answers open because neither of its two predicted responses was observed.') };
      if (before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed || before.state !== after.state) return { events: [] };
      const observed = describeUnresolvedScopeReturn(rows, frames.length ? frames : [returned], scene.boxes);
      const [firstSite, ...otherSites] = observed.sites ?? [];
      const focus: NativeBoardFocus[] = firstSite ? [{ label: 'One measured site in this return', box: firstSite }]
        : observed.outside ? [{ label: 'Changed area outside the tracked sites', box: observed.outside },
          { label: 'Example of an unchanged tracked site', box: scene.boxes[0] }] : [];
      const animation = frames.length && focus.length && observed.frameIndex !== undefined
        ? { frameIndex: observed.frameIndex, bounds: encloseReturnRegions(focus[0]!.box, [...otherSites, ...focus.slice(1).map(item => item.box)]),
          comparison: 'tracked_sites' as const, focus } : undefined;
      const count = memory.possible.length;
      const result = `${observed.observation} SIC keeps ${count} possible ${count === 1 ? 'answer' : 'answers'} open.`;
      return { events: [], ...finding('undecided', result), ...(animation ? { resolutionAnimation: animation } : {}) };
    },
    state: () => ({ ...memory }),
    restore(state: NativeRecord) { memory = structuredClone(state as State); },
  };
}
