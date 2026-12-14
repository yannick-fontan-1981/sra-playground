import { measureSubsetScene, subsetFeedback } from '../logos-engine/v6-subset-diagnosis.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { assessHypothesisPartition } from './discriminating-experiment.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { describeUnresolvedScopeReturn, measureGroupResponse, observeVisibleScope, type VisibleScope } from './observed-group-effects.ts';
import { hasSeriesAlternative } from './public-input-exploration.ts';
import { withdraw } from './inner-voice-proofs.ts';
import { scopeQuestion, reuseScope } from './functional-memory.ts';
import { exhaustedGroupTests } from './group-test-exhaustion.ts';
import { scopeChoiceRationale, scopeOptionFacts, type ScopeChoiceBasis, type ScopeChoiceFacts } from './choice-scope-rationale.ts';

export const learnScopeEffectsId = 'sic_learn_scope_effects';
export const learnVisibleGroupEffectsId = 'sic_learn_visible_group_effects';

type Scene = VisibleScope;
type Mode = 'test' | 'navigate';
type Effect = { mode: Mode; ref: string };
type State = { epoch: number; universe: string; possible: number[]; tried: string[];
  effects: Record<string, Effect>; refs: string[]; hypothesisRefuted: boolean; lastAttemptRef?: string };
type Choice = { box: NativeBox; point: NativePoint; key: string; shape?: string; mode?: Mode; support?: string;
  group: number[]; possibleAfter: number; density: number; selection?: 'dense_probe' | 'available_access' };
type Proposal = NativeProposal & { local: State; scene: Scene; choice: Choice; needId: string };

const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const attempt = (focus: readonly number[], point: NativePoint) => JSON.stringify([focus, point]);

function explainScopeChoice(choice: Choice, possible: readonly number[]) {
  const [x, y] = choice.point;
  const location = `column ${x + 1}, row ${y + 1}`;
  if (choice.mode === 'navigate') return {
    why: `An earlier click on this control shape changed the visible group. SIC reuses it at ${location} to reach more candidates while preserving what it has ruled out.`,
    expected: 'Look for a different group to become visible while the remaining candidates stay the same.',
  };
  if (!choice.shape) return {
    why: `The candidate at ${location} is still possible. A direct click tests this one site and can tell SIC whether to keep it among the candidates.`,
    expected: 'Check whether the reaction stays around this site or reaches the whole grid.',
  };
  const inGroup = possible.filter(member => choice.group.includes(member)).length;
  const scope = `This control’s visible group contains ${inGroup} of the ${possible.length} remaining candidates.`;
  const split = `If it tests the group, either scope of response would leave at most ${choice.possibleAfter} candidates.`;
  if (choice.mode === 'test') return {
    why: `${scope} An earlier return established the group test. This group gives the smallest worst-case candidate count of the known tests, leaving at most ${choice.possibleAfter}.`,
    expected: 'Compare the first sites that react with the whole grid to decide which candidates remain.',
  };
  const selection = choice.selection === 'dense_probe'
    ? 'Among untested controls tied to groups that could divide the candidates, this one has the most filled pixels per column.'
    : 'This is the first eligible control SIC can try before testing individual sites.';
  return {
    why: `SIC tries the control at ${location}. ${scope} ${selection}${choice.possibleAfter < possible.length ? ` ${split}` : ''}`,
    expected: 'Look for a different visible group or a reaction that starts in a group and stays there or spreads across the grid.',
  };
}

function choose(scene: Scene, local: State, recordChoice?: (facts: ScopeChoiceFacts) => void): Choice | null {
  const { focus, controls, boxes, scope_members: scopeMembers } = scene;
  const remaining = local.possible.length;
  const make = (box: NativeBox, group: number[], density: number, shape?: string): Choice | null => {
    const point = center(box), key = attempt(focus, point);
    if (local.tried.includes(key)) return null;
    const overlap = local.possible.filter(member => group.includes(member)).length;
    if (!overlap) return null;
    const assessment = assessHypothesisPartition([overlap, remaining - overlap])!;
    const known = shape ? local.effects[shape] : undefined;
    return { box, point, key, group, density, possibleAfter: assessment.remaining,
      ...(shape ? { shape } : {}), ...(known ? { mode: known.mode, support: known.ref } : {}) };
  };
  const available = controls.flatMap(control => {
    const candidate = make(control.bbox, scopeMembers[control.color] ?? [], control.area / control.shape[0], JSON.stringify(control.shape));
    return candidate ? [candidate] : [];
  });
  const rankedSplits = available.filter(offer => offer.mode === 'test' && offer.possibleAfter < remaining)
    .sort((a, b) => a.possibleAfter - b.possibleAfter);
  const describe = (offer: Choice) => {
    const mark = controls.find(control => center(control.bbox).every((value, i) => value === offer.point[i]));
    return scopeOptionFacts({ point: offer.point, shape: offer.shape, group: offer.group, color: mark ? Number(mark.color) : undefined, worstRemaining: offer.possibleAfter,
      mode: offer.mode ?? (offer.shape ? 'unmeasured' : 'candidate'), effectRef: offer.support,
      ...(offer.shape && mark ? { markPixels: mark.area, markColumns: mark.shape[0], density: offer.density } : {}) }, local.possible);
  };
  const retain = (choice: Choice, basis: ScopeChoiceBasis, compared: readonly Choice[]) => {
    recordChoice?.({ basis, objective: 'find_global_response_member', hypothesis: 'one_member_causes_global_response', selected: describe(choice), compared: compared.map(describe), possible: local.possible,
      focus, totalSites: boxes.length, knownSplits: rankedSplits.length });
    return choice;
  };
  const split = rankedSplits[0];
  if (split) return retain(split, 'known_split', rankedSplits);
  const learnedTest = Object.values(local.effects).some(effect => effect.mode === 'test');
  if (!learnedTest) {
    const rankedProbes = available.filter(offer => !offer.mode && offer.possibleAfter < remaining).sort((a, b) => b.density - a.density);
    const probe = rankedProbes[0];
    if (probe) return retain({ ...probe, selection: 'dense_probe' }, 'dense_probe', rankedProbes);
  }
  if (remaining > 2) {
    const access = available.find(offer => offer.mode !== 'test');
    if (access) return retain({ ...access, selection: 'available_access' }, access.mode === 'navigate' ? 'known_navigation' : 'unknown_access',
      available.filter(offer => offer.mode !== 'test'));
  }
  for (const member of local.possible) {
    const individual = make(boxes[member]!, [member], 0);
    if (individual) return retain(individual, remaining === 1 ? 'single_candidate' : 'first_candidate',
      local.possible.flatMap(candidate => { const option = make(boxes[candidate]!, [candidate], 0); return option ? [option] : []; }));
  }
  return null;
}

export function createSicLearnScopeEffects(family = learnScopeEffectsId): NativeFamily<Proposal> {
  const fromVisibleGroups = family === learnVisibleGroupEffectsId;
  const readScene = (rows: NativeRows): Scene | null => fromVisibleGroups
    ? observeVisibleScope(rows) : measureSubsetScene(rows) as Scene | null;
  let memory: State | null = null;
  let exhausted: NativeRecord | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    currentProposalRefusal: observation => exhausted?.observation_ref === observation.observation_ref ? exhausted : null,
    async attachPrograms(registry) {
      if (fromVisibleGroups) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      exhausted = null;
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      if (fromVisibleGroups && observation.available_action_refs.some(action => /^ACTION[1-5]$/.test(action))) return null;
      const scene = readScene(rows);
      if (!scene) return null;
      const local: State = memory?.epoch === observation.level_epoch && memory.universe === scene.universe_ref ? memory : {
        epoch: observation.level_epoch, universe: scene.universe_ref, possible: scene.boxes.map((_, i) => i),
        tried: [], effects: memory?.effects ?? {}, refs: [], hypothesisRefuted: false,
      };
      if (local.hypothesisRefuted) return null;
      let sourceFacts: ScopeChoiceFacts | undefined;
      const shared = execution?.readFunctionalMemory?.();
      if(shared?.series && hasSeriesAlternative(shared.series,observation,rows,_inputs))return null;
      const transfers = [];
      const cuts: { source: {before:string;after:string;command:string}; alternate:string }[] = [];
      let choice = choose(scene, local, facts => { sourceFacts = facts; });
      // Consult the other strategy only for actual, otherwise eligible probes.
      // The original tried list stays owned by this family.
      const tried = local.tried.slice();
      while (choice && shared?.tests.length && !choice.mode) {
        const receipt = reuseScope(shared,family,scopeQuestion(scene,choice,rows));
        if (!receipt) break;
        if (execution?.recordProofRead) {
          // At the first use of this root, earlier independent refusals are
          // unchanged. Can the exact same candidate still be rejected?
          const masked = {...shared,tests:withdraw(shared.tests,receipt)};
          if (!reuseScope(masked,family,scopeQuestion(scene,choice,rows))) {
            cuts.push({source:{before:receipt.before,after:receipt.after,command:receipt.action},
              alternate:receipt.action});
          }
        }
        transfers.push(receipt);
        tried.push(choice.key);
        choice = choose(scene, {...local,tried}, facts => { sourceFacts = facts; });
      }
      for (const cut of cuts) execution?.recordProofRead?.({
        reader:family,source:cut.source,rules:['C13'],supported:['C13'],independent:[],
        withProof:choice ? 'ACTION6:'+choice.point.join(',') : null,withoutProof:cut.alternate,
      });
      if (!choice && transfers.length) {
        exhausted = { reason:'shared_scope_receipts', observation_ref:observation.observation_ref,
          frame_hash:observation.frame_hash, level_epoch:observation.level_epoch, release_authority:false, transfers };
        return null;
      }
      if (!choice) {
        exhausted = exhaustedGroupTests(observation, local.tried.length, local.possible.length, local.lastAttemptRef);
        return null;
      }
      const ref = observation.observation_ref;
      const prior = [...new Set([choice.support, ...local.refs, ...transfers.flatMap(t=>[t.before,t.after])].filter((value): value is string => !!value && value !== ref))];
      const evidence: [string, ...string[]] = [ref, ...prior];
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: 'ACTION6', expected: choice.point, evidence };
      const legacy = fromVisibleGroups ? null : resolveNavigationPrimitives({ mode, evidence, probe: !choice.mode ? offer : null,
        access: choice.mode === 'navigate' ? offer : null, interaction: choice.mode === 'test' ? offer : null });
      const facts = { routeSupported: choice.mode === 'navigate', eligibleProbe: !choice.mode, knownInteraction: choice.mode === 'test', mode };
      const decision = fromVisibleGroups ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : undefined;
      const primitive = choice.mode === 'navigate' ? 'P07' : choice.mode === 'test' ? 'P02' : 'P05';
      if (fromVisibleGroups && decision?.result !== primitive) return null;
      const strategy = fromVisibleGroups ? primitive : legacy?.selected?.id;
      if (!strategy) return null;
      const purpose = choice.mode === 'navigate' ? 'Access a group while preserving the remaining candidates'
        : choice.mode === 'test' ? 'Reuse the observed group test to distinguish remaining candidates'
          : choice.shape ? 'Measure whether this control changes the view or tests the group' : 'Test the remaining candidate at its visible cell';
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point, { reason: purpose, evidence });
      if (!witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'resolve_scope_feedback', scope: ref.split(':revision:', 1)[0]!,
        subjects: [scene.universe_ref], parentObjective: parent, satisfactionContract: 'official_progress_after_candidate_confirmation' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = family + ':' + need.id, [x, y] = choice.point, action = { action_ref: 'ACTION6', data: { x, y } };
      const sourceEvidence = [...new Set([...evidence, ...sourceFacts!.compared.flatMap(offer => offer.effectRef ? [offer.effectRef] : [])])];
      const sourceChoice = scopeChoiceRationale(sourceFacts!, sourceEvidence);
      return {
        status: 'proposed', kind: family, local, scene, choice, needId: need.id,
        scopeQuestion:scopeQuestion(scene,choice,rows), ...(transfers.length ? {functionalTransfers:transfers} : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, point_binding: witness, expected_after: null, resolutionExplanation: {
          ...explainScopeChoice(choice, local.possible),
          choice: sourceChoice,
          boardFocus: [{ label: choice.shape ? 'Control tested' : 'Candidate tested', box: choice.box }],
        } }],
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Identify which candidate causes the global response', situation: purpose,
          evidence, agenda: legacy?.entries ?? [], mode, triggerCard: fromVisibleGroups ? chooseLanding : legacy?.card,
          target: choice.box, members: choice.group.map(member => scene.boxes[member]),
          remainingCandidates: local.possible.length },
        question: { reason: purpose, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: purpose, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, current) {
      const admitted = index === 0 && proposal.binding?.observation_ref === current.observation_ref;
      return { admitted, reason: admitted ? 'scope_control_bound' : 'scope_changed' };
    },
    after(proposal, _index, before, after) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      return { matched: null, seal_prefix: true, reason: 'check_view_and_animation_separately' };
    },
    record(before, after, _command, rows, returned, { local, scene, choice }, _index, frames) {
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const visibleFrames = frames.length ? frames : [returned];
      let frameIndex: number | undefined;
      const reportFrame = (index: number) => { frameIndex = index; };
      const legacy = fromVisibleGroups ? null : subsetFeedback(rows, visibleFrames, scene, reportFrame);
      const feedback = fromVisibleGroups ? measureGroupResponse(rows, visibleFrames, scene.boxes, reportFrame)
        : legacy?.status === 'sealed_scope_feedback' ? { tested: legacy.tested as number[], reachesEverySite: legacy.label === 'GLOBAL' } : null;
      const tried = [...local.tried, choice.key], refs = [...local.refs.slice(-3), after.observation_ref];
      if (feedback) {
        const tested = new Set(feedback.tested), result = feedback.reachesEverySite ? 'GLOBAL' : 'LOCAL';
        const possible = local.possible.filter(member => tested.has(member) === feedback.reachesEverySite);
        const effects = choice.shape ? { ...local.effects, [choice.shape]: { mode: 'test' as const, ref: after.observation_ref } } : local.effects;
        memory = { ...local, possible, tried, refs, effects, hypothesisRefuted: !possible.length, lastAttemptRef: after.observation_ref };
        const eliminated = local.possible.length - possible.length;
        const reviewEvidence = `${tested.size} ${tested.size === 1 ? 'site' : 'sites'} reacted first. The effect ${feedback.reachesEverySite ? 'spread to the whole grid' : 'stayed inside the tested group'}. SIC ruled out ${eliminated} of ${local.possible.length} candidates.`;
        const animation: Pick<NativeRecordResult, 'resolutionAnimation'> = frameIndex === undefined || !frames.length ? {} : {
          resolutionAnimation: {
            frameIndex, bounds: encloseReturnRegions(choice.box, scene.boxes), comparison: 'tracked_sites',
            focus: [{ label: 'Control tested', box: choice.box }],
          },
        };
        return { events: [{ kind: 'sic_observed_scope_feedback', result, tested: tested.size,
          candidates: possible.length, modelRefuted: !possible.length, observation: after.observation_ref }],
          reviewEvidence, resolutionFinding: { verdict: possible.length ? 'supported' : 'refuted', observed: reviewEvidence }, ...animation };
      }
      const next = readScene(returned);
      const changed = next?.universe_ref === scene.universe_ref && JSON.stringify(next?.focus) !== JSON.stringify(scene.focus);
      const effects = choice.shape && changed ? { ...local.effects, [choice.shape]: { mode: 'navigate' as const, ref: after.observation_ref } } : local.effects;
      memory = { ...local, tried, effects, refs: changed ? refs : local.refs, lastAttemptRef: after.observation_ref };
      if (changed) return { events: [{ kind: 'sic_observed_scope_navigation', candidates: local.possible.length, observation: after.observation_ref }],
        reviewEvidence: `A different group of ${next!.focus.length} sites became visible. SIC keeps the same ${local.possible.length} candidates while it inspects the new group.` };
      const observation = legacy?.status === 'partial_propagation_unknown'
        ? 'The reaction spread beyond the first group without reaching the whole grid.'
        : describeUnresolvedScopeReturn(rows, visibleFrames, scene.boxes).observation;
      const reviewEvidence = `${observation} SIC keeps all ${local.possible.length} candidates open.`;
      return { events: [], reviewEvidence, resolutionFinding: { verdict: 'undecided', observed: reviewEvidence } };
    },
    state: () => ({ memory }),
    restore(value: NativeRecord) { memory = structuredClone(value.memory as State | null); },
  };
}
