import { measureOrderedRecruitment } from '../logos-engine/v6-ordered-recruitment-geometry.ts';
import { orderedRecruitmentAlternativesCooperative, orderedRecruitmentSummary } from '../logos-engine/v6-ordered-recruitment-projection.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';

export const orderedReplenishmentId = 'sic_ordered_replenishment';
export const learnOrderedReplenishmentId = 'sic_prepare_ordered_encounters';
export const orderedReplenishmentStrategies = {
  test_ordered_encounter: 'Test the visible encounter and compare the surviving order',
  recruit_for_next_encounter: 'Choose reinforcement that can survive the visible encounters',
  resolve_final_ordered_encounter: 'Test the projected final encounter',
} as const;
const graph = compileStrategyGraph({ id: 'preserve_a_viable_ordered_team', version: 1, order: 'FALLBACK',
  priorities: ['resolve_final_ordered_encounter', 'recruit_for_next_encounter', 'test_ordered_encounter'],
  strategies: {
    test_ordered_encounter: [{ fact: 'intermediate', expected: true, label: 'A complete conditional route starts with an encounter followed by another visible stage' }],
    recruit_for_next_encounter: [{ fact: 'recruit', expected: true, label: 'The visible quota permits a reinforcement and all best continuations choose the same type' }],
    resolve_final_ordered_encounter: [{ fact: 'final', expected: true, label: 'The prior stages were observed and the projected encounter is the last one' }],
  },
}, ['intermediate', 'recruit', 'final']);

// The legend and order suggest a model to test. A projected result is checked after every single action.
const hypotheses = {
  queue_order_hypothesis: 'front_spiral_inward', append_hypothesis: 'tail', winner_hypothesis: 'KEEP', tie_hypothesis: 'REMOVE_BOTH',
  search_bound: 4096, quota_bound: 8, engage_prior: 'ACTION5', point_action: 'ACTION6',
  hypotheses: ['paired_legend_colors_may_be_camp_equivalent_types', 'calibrated_legend_direction_may_extend_to_other_rows',
    'front_anchored_spiral_order_not_private_path', 'equal_types_may_remove_both_alternatives_retained',
    'button_may_append_one_occurrence_and_exhaust_quota', 'engagement_may_reduce_heads_to_closure',
    'all_visible_rooms_contribute_to_terminal_survival'],
};
type Encounter = { room: number; phase: string; quota: number | null; queue: number[]; enemy: number[] };
type Step = { action: { action_ref: string; data?: { x: number; y: number } }; kind: 'assign' | 'engage';
  projected_context: Encounter | null };
type Plan = { steps: Step[]; cost: number; survivors: number };
type State = { epoch: number; order: NativeBox[] | null; count: number; stopped: boolean; evidence: string[]; interactionRef?: string };
type Proposal = NativeProposal & { order: NativeBox[]; prediction: Encounter | null; needId: string; local: State; engage?: boolean;
  finalEncounter?: { room: number; survivors: number } };
const empty = (epoch = 0): State => ({ epoch, order: null, count: 0, stopped: false, evidence: [] });
const matches = (a: Encounter, b: Encounter | null) => b !== null && a.room === b.room && a.phase === b.phase
  && a.quota === b.quota && JSON.stringify(a.queue) === JSON.stringify(b.queue) && JSON.stringify(a.enemy) === JSON.stringify(b.enemy);
const pieces = (count: number) => `${count} ${count === 1 ? 'piece' : 'pieces'}`;

export function createSicOrderedReplenishment(family = orderedReplenishmentId, transferObservedEncounter = false): NativeFamily<Proposal> {
  const learns = family === learnOrderedReplenishmentId;
  let state = empty();
  let scored: { epoch: number; interaction: string; refs: string[] } | null = null;
  let choose: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) choose = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')
        || !inputs.some(command => command.action_ref === 'ACTION5')) return null;
      const continuation = state.epoch === observation.level_epoch ? state : null;
      const observed = learns && !continuation ? execution?.readEncounterTransition?.() : null;
      const presence = transferObservedEncounter && scored?.epoch === observation.level_epoch ? scored : null;
      const local = continuation ?? { ...empty(observation.level_epoch),
        ...(observed?.afterRef === observation.observation_ref
          ? { interactionRef: observed.afterRef, evidence: [observed.beforeRef] } : presence ? { interactionRef: presence.interaction, evidence: presence.refs } : {}) };
      if (learns && !local.interactionRef) return null;
      if (local.stopped || local.count >= 32) return null;
      const scene = measureOrderedRecruitment(rows, local.order);
      if (!scene) return null;
      const [candidates, result] = await orderedRecruitmentAlternativesCooperative(scene, hypotheses, observation,
        Math.min(remaining, 32 - local.count), execution);
      if (result.truncated || !candidates.length) return null;
      const plans = (candidates as Plan[]).filter(plan => plan.steps.length)
        .sort((a, b) => a.cost - b.cost || b.survivors - a.survivors);
      const best = plans[0];
      if (!best) return null;
      const offers = plans.filter(plan => plan.cost === best.cost && plan.survivors === best.survivors);
      const move = best.steps[0]!;
      if (offers.some(plan => JSON.stringify(plan.steps[0]) !== JSON.stringify(move))) return null;
      const command: NativeCommand = { action_ref: move.action.action_ref, data: move.action.data ?? {} };
      const point: NativePoint | null = move.action.data ? [move.action.data.x, move.action.data.y] : null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(local.interactionRef ? [local.interactionRef] : [])].filter(item => item !== ref))];
      const engage = move.kind === 'engage';
      const situation = { eligibleProbe: engage && !local.interactionRef, routeSupported: !engage,
        knownInteraction: engage && !!local.interactionRef, mode: execution?.reasoningMode ?? 'exploration' };
      const decision = learns ? await choose?.run({ situation }, { signal: execution?.signal }) : null;
      const resolved = learns ? null : resolveStrategyGraph({ graph, mode: 'active', facts: {
        intermediate: { value: move.kind === 'engage' && move.projected_context !== null, evidence },
        recruit: { value: move.kind === 'assign', evidence },
        final: { value: move.kind === 'engage' && move.projected_context === null, evidence },
      }, planners: { test_ordered_encounter: () => command, recruit_for_next_encounter: () => command,
        resolve_final_ordered_encounter: () => command } });
      const projected = !engage ? 'recruit_for_next_encounter'
        : move.projected_context === null ? 'resolve_final_ordered_encounter' : 'test_ordered_encounter';
      const required = !engage ? 'P07' : situation.knownInteraction ? 'P02' : 'P05';
      const strategy = decision?.result === required ? projected : resolved?.selected?.id;
      if (!strategy) return null;
      const label = orderedReplenishmentStrategies[strategy], parent = 'G_official_completion';
      const goal = { kind: 'preserve_queue_through_visible_encounters', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['connected_encounter_rooms'], parentObjective: parent, satisfactionContract: 'observe_official_progress_after_final_encounter' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `ordered-replenishment:${need.id}`, actions = [command];
      const binding = point ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
      const current = orderedRecruitmentSummary(scene) as Encounter;
      const finalEncounter = engage && !move.projected_context ? { room: current.room, survivors: best.survivors } : undefined;
      const buttons = scene.buttons as { point: NativePoint; value: number }[];
      const selectedColor = point ? buttons.find(button => button.point[0] === point[0] && button.point[1] === point[1])?.value : undefined;
      const selectedPiece = selectedColor === undefined ? 'this piece' : `the ${colorName(selectedColor, observation.palette ?? [])} piece`;
      const agreement = offers.length > 1 ? ` All ${offers.length} tied plans start with this command.` : '';
      const resolutionExplanation = engage ? {
        why: `The queues have ${pieces(current.queue.length)} on the controlled side and ${pieces(current.enemy.length)} opposite. ${finalEncounter
          ? `This is the last visible encounter. The measured ordering and legend predict ${pieces(best.survivors)} left on the controlled side.`
          : `The conditional route keeps ${pieces(move.projected_context!.queue.length)} for the next stage.`}${agreement}`,
        expected: finalEncounter ? 'Check whether the opposing queue clears and which pieces remain before the game advances.'
          : 'Compare the surviving order and the reinforcement allowance for the next stage.',
      } : {
        why: `The allowance permits another piece. In the shortest viable plans, adding ${selectedPiece} at the end prepares the later encounters.${agreement}`,
        expected: 'Check that the selected piece joins the end of the queue and the allowance decreases by one.',
      };
      return { status: 'proposed', kind: family, actions, order: scene.order, prediction: move.projected_context, needId: need.id, local,
        ...(finalEncounter ? { finalEncounter } : {}),
        ...(decision ? { engage, sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation } } : {}),
        steps: [{ action: command, expected_after: null, ...(binding ? { point_binding: binding } : {}), resolutionExplanation }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Keep an ordered team able to pass the visible encounters', mode: local.count ? 'solving' : 'exploration',
          situation: label, agenda: resolved?.entries ?? [], evidence, encounter: scene.order[scene.current], nextEncounter: scene.order[scene.current + 1] ?? null,
          control: binding?.bbox ?? null },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'ordered_encounter_bound' : 'ordered_encounter_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const scene = measureOrderedRecruitment(second, proposal.order);
      const matched = !!scene && matches(orderedRecruitmentSummary(scene) as Encounter, proposal.prediction);
      return { matched, seal_prefix: true, reason: matched ? 'ordered_encounter_confirmed' : 'ordered_encounter_contradicted' };
    },
    record(before, after, command, _first, second, proposal, _index, frames) {
      if (transferObservedEncounter && after.levels_completed > before.levels_completed && proposal.local.interactionRef) {
        scored = { epoch: after.level_epoch, interaction: proposal.local.interactionRef,
          refs: [...proposal.local.evidence.slice(-4), before.observation_ref, after.observation_ref] };
      }
      if (after.levels_completed > before.levels_completed && proposal.finalEncounter) {
        const { room, survivors } = proposal.finalEncounter;
        const visible = new Set(publicCompletionFrames(before, after, second, frames ?? []));
        const witness = observedCompletionFrame(frames ?? [], proposal.order[room]!, frame => {
          if (!visible.has(frame)) return false;
          const measured = measureOrderedRecruitment(frame, proposal.order);
          const result = measured?.rooms[room];
          return !!result && measured.current === room && result.right.length === 0 && result.left.length === survivors;
        });
        if (witness) return { events: [], resolutionCompletion: witness,
          reviewEvidence: `The winning animation shows the opposing queue empty and ${pieces(survivors)} left on the controlled side, as projected.` };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const scene = measureOrderedRecruitment(second, proposal.order), local = proposal.local;
      const matched = !!scene && matches(orderedRecruitmentSummary(scene) as Encounter, proposal.prediction);
      state = { ...local, order: proposal.order, count: local.count + 1, stopped: !matched,
        ...(proposal.engage && matched ? { interactionRef: after.observation_ref } : {}),
        evidence: [...local.evidence.slice(-3), after.observation_ref] };
      const reviewEvidence = matched ? command.action_ref === 'ACTION6'
        ? 'The piece joined the queue and the allowance changed as projected.'
        : `The next stage began with ${pieces(proposal.prediction!.queue.length)} in the projected order.`
        : 'The returned order or allowance differed from the forecast. The current plan stops.';
      return { events: [], reviewEvidence };
    },
    state: () => ({ ...state, ...(scored ? { scored } : {}) }),
    restore(value: NativeRecord) {
      const { scored: retained, ...local } = structuredClone(value);
      state = local as State;
      scored = retained as typeof scored ?? null;
    },
  };
}
