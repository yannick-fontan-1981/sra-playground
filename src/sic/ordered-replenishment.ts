import {assignmentEffect,assignmentResult} from './assignment-transaction.ts';
import { rankQueueReserves } from './queue-reserves.ts';
import type { Reserve } from './inner-voice-reserves.ts';
import { queueQuestions, queueBalance, projectCompensation, assessCompensation } from './resource-questions.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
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
import { replenishmentChoiceRationale } from './choice-progress-rationales.ts';
import { replenishmentClarityContext, replenishmentClarityRationale } from './choice-replenishment-clarity.ts';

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
  type: number | null; expected_context: Encounter; projected_context: Encounter | null };
type Duel = { duel_cursor: number; left_head_ref: string; right_head_ref: string; outcome: 'LEFT' | 'RIGHT' | 'BOTH' | 'STOP';
  consumed_occurrence_refs: string[] };
type Plan = { steps: Step[]; cost: number; survivors: number; trace: Duel[] };
type Button = { point: NativePoint; type: number; value: number };
type Lineup = { controlled: ReadonlyMap<number, string>; opposing: ReadonlyMap<number, string> };
type State = { epoch: number; order: NativeBox[] | null; count: number; stopped: boolean; evidence: string[]; interactionRef?: string };
type Proposal = NativeProposal & { assignment?: ReturnType<typeof assignmentEffect>;reserve:Reserve; balance?: ReturnType<typeof projectCompensation>; balanceRoom?: number; order: NativeBox[]; prediction: Encounter | null; needId: string; local: State; engage?: boolean;
  finalEncounter?: { room: number; survivors: number; types?: number[]; order?: string } };
const empty = (epoch = 0): State => ({ epoch, order: null, count: 0, stopped: false, evidence: [] });
const matches = (a: Encounter, b: Encounter | null) => b !== null && a.room === b.room && a.phase === b.phase
  && a.quota === b.quota && JSON.stringify(a.queue) === JSON.stringify(b.queue) && JSON.stringify(a.enemy) === JSON.stringify(b.enemy);
const pieces = (count: number) => `${count} ${count === 1 ? 'piece' : 'pieces'}`;

function lineupColors(buttons: readonly Button[], pairs: readonly number[][], palette: readonly string[]): Lineup {
  const controlled = new Map(buttons.map(button => [button.type, colorName(button.value, palette)]));
  const opposing = new Map<number, string>();
  for (const button of buttons) {
    const ink = pairs[button.type]?.find(value => value !== button.value);
    if (ink !== undefined) opposing.set(button.type, colorName(ink, palette));
  }
  return { controlled, opposing };
}

function orderedColors(queue: readonly number[], colors: ReadonlyMap<number, string>) {
  return queue.map(type => colors.get(type) ?? 'unidentified color').join(' → ');
}

function nextEncounterDuel(plan: Plan, colors: Lineup, recruitIndex?: number) {
  const encounter = plan.steps.find(step => step.kind === 'engage')?.expected_context;
  if (!encounter || !plan.trace.length) return '';
  const next = plan.trace.findIndex((duel, index) => index > 0 && duel.duel_cursor === 0);
  const duels = next < 0 ? plan.trace : plan.trace.slice(0, next);
  const duel = recruitIndex === undefined ? duels[0] : duels.find(row => row.left_head_ref === `ally:${recruitIndex}`);
  if (!duel) return ' The projection keeps the reinforcement in the queue after the next encounter.';
  const left = colors.controlled.get(encounter.queue[Number(duel.left_head_ref.split(':')[1])]!);
  const right = colors.opposing.get(encounter.enemy[Number(duel.right_head_ref.split(':')[1])]!);
  if (!left || !right || duel.outcome === 'STOP') return '';
  const effect = duel.outcome === 'LEFT' ? `the ${left} piece to survive`
    : duel.outcome === 'RIGHT' ? `the ${right} opposing piece to survive` : 'both pieces to be removed';
  return ` When ${left} faces ${right} at the front, the model expects ${effect}.`;
}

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
      const resources = queueQuestions(observation.observation_ref, scene.quota,
        (scene.buttons as Button[]).map(button => 'ACTION6/' + button.point.join(',')));
      const current = orderedRecruitmentSummary(scene) as Encounter;
      const balance = projectCompensation(observation.observation_ref, resources, queueBalance, [current.quota, current.queue.length], 1);
      const [candidates, result] = await orderedRecruitmentAlternativesCooperative(scene, hypotheses, observation,
        Math.min(remaining, 32 - local.count), execution);
      if (result.truncated || !candidates.length) return null;
      const ranked = rankQueueReserves(observation.observation_ref, current, Math.min(remaining, 32 - local.count),
        (candidates as Plan[]).filter(plan => plan.steps.length), balance);
      if (!ranked) return null;
      const plans = ranked.supported.map(p => p.route);
      const best = plans[0]!;
      const offers = ranked.ties.map(p => p.route);
      const move = best.steps[0]!;
      if (offers.some(plan => JSON.stringify(plan.steps[0]) !== JSON.stringify(move))) return null;
      const command: NativeCommand = { action_ref: move.action.action_ref, data: move.action.data ?? {} };
      const point: NativePoint | null = move.action.data ? [move.action.data.x, move.action.data.y] : null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(local.interactionRef ? [local.interactionRef] : [])].filter(item => item !== ref))];
      const engage = move.kind === 'engage';
      const assignment=!engage && move.projected_context ? assignmentEffect(observation,command,scene,move.projected_context):undefined;
      if(!engage&&!assignment)return null;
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
      const buttons = scene.buttons as Button[];
      const selectedColor = point ? buttons.find(button => button.point[0] === point[0] && button.point[1] === point[1])?.value : undefined;
      const selectedPiece = selectedColor === undefined ? 'this piece' : `the ${colorName(selectedColor, observation.palette ?? [])} piece`;
      const colors = lineupColors(buttons, scene.legend.pairs, observation.palette ?? []);
      let finalEncounter: Proposal['finalEncounter'];
      if (engage && !move.projected_context) {
        const removed = new Set(best.trace.flatMap(duel => duel.consumed_occurrence_refs));
        const survivors = current.queue.filter((_, index) => !removed.has(`ally:${index}`));
        finalEncounter = { room: current.room, survivors: best.survivors, ...(survivors.length === best.survivors
          ? { types: survivors, order: orderedColors(survivors, colors.controlled) } : {}) };
      }
      const agreement = offers.length > 1 ? ` All ${offers.length} tied plans start with this command.` : '';
      const forecast = move.projected_context;
      const order = forecast ? orderedColors(forecast.queue, colors.controlled) : '';
      const allowance = forecast?.quota !== null && forecast?.quota !== undefined
        ? ` The reinforcement allowance should be ${forecast.quota}.` : '';
      const followingRecruits = [...new Set(offers.flatMap(plan => {
        const next = plan.steps[1];
        return next?.kind === 'assign' && next.type !== null ? [next.type] : [];
      }))];
      const nextChoice = followingRecruits.length > 1
        ? ` The equally ranked routes then split between ${followingRecruits.map(type => colors.controlled.get(type)).join(' or ')} as the next reinforcement. Each projects ${pieces(best.survivors)} surviving the last encounter.`
        : '';
      const alternative = engage ? undefined : plans.find(plan => plan.steps[0]?.kind === 'assign' && plan.steps[0].type !== move.type);
      const alternativeType = alternative?.steps[0]?.type;
      const alternativeColor = alternativeType != null ? colors.controlled.get(alternativeType) : undefined;
      const recruitmentReason = alternative && alternativeColor
        ? `The plan starting with ${selectedPiece} takes ${best.cost} commands and projects ${pieces(best.survivors)} left at the end. The best plan starting with ${alternativeColor} takes ${alternative.cost} commands and leaves ${pieces(alternative.survivors)}. SIC ranks shorter routes first, then longer surviving queues.`
        : buttons.length > 1 && !alternative
          ? `Under the current model and command budget, ${selectedPiece} is the only recruitment choice with a route through all the visible encounters.`
          : `The measured allowance permits ${selectedPiece}. The projected route takes ${best.cost} commands and leaves ${pieces(best.survivors)} at the end.`;
      const resolutionExplanation = engage ? {
        why: `The queues have ${pieces(current.queue.length)} on the controlled side and ${pieces(current.enemy.length)} opposite. ${finalEncounter
          ? `This is the last visible encounter. The measured ordering and legend predict ${pieces(best.survivors)} left on the controlled side.`
          : `The conditional route keeps ${pieces(forecast!.queue.length)} for the next stage.`}${nextEncounterDuel(best, colors)}${agreement}${nextChoice}`,
        expected: finalEncounter ? finalEncounter.order
          ? `Check that the opposing queue clears and the controlled survivors read ${finalEncounter.order} from front to back.`
          : 'Check whether the opposing queue clears and which pieces remain before the game advances.'
          : `Check that the surviving queue reads ${order} from front to back.${allowance}`,
      } : {
        why: `${recruitmentReason}${nextEncounterDuel(best, colors, current.queue.length)}${agreement}${nextChoice}`,
        expected: `Check that ${selectedPiece} joins the back of the queue, giving ${order} from front to back.${allowance}${forecast?.phase === 'COMBAT'
          ? ` The next encounter should show ${orderedColors(forecast.enemy, colors.opposing)} opposite.` : ''}`,
        ...(local.evidence.length ? { primaryEvidence: local.evidence.at(-1) } : {}),
      };
      const choiceFacts = { engage, known: !!local.interactionRef, final: move.projected_context === null,
        selectedInk: selectedColor ?? null, selectedType: move.type, quota: current.quota, own: current.queue, enemy: current.enemy,
        forecast, cost: best.cost, survivors: best.survivors, offers: offers.length,
        candidates: plans.map(plan => ({ cost: plan.cost, survivors: plan.survivors, type: plan.steps[0]!.type, kind: plan.steps[0]!.kind })),
        buttons: buttons.length, trace: best.trace, followingTypes: followingRecruits, hypotheses, remaining: Math.min(remaining, 32 - local.count),
      };
      // Only this dedicated family changes its explanation; learned preparation keeps its existing producer.
      const choice = family === orderedReplenishmentId
        ? replenishmentClarityRationale({ ...choiceFacts, clarity: replenishmentClarityContext(scene as Parameters<typeof replenishmentClarityContext>[0], best, finalEncounter?.types) }, evidence)
        : replenishmentChoiceRationale(choiceFacts, evidence);
      return { status: 'proposed', kind: family, actions, resources, reserve: ranked.best.reserve,...(assignment?{assignment}:{}),
        ...(balance && !engage ? { balance, balanceRoom: current.room } : {}), order: scene.order, prediction: move.projected_context, needId: need.id, local,
        ...(finalEncounter ? { finalEncounter } : {}),
        ...(decision ? { engage, sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation } } : {}),
        steps: [{ action: command, expected_after: null, ...(binding ? { point_binding: binding } : {}), resolutionExplanation: { ...resolutionExplanation, choice } }],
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
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const scene = measureOrderedRecruitment(second, proposal.order);
      const actual = scene ? orderedRecruitmentSummary(scene) as Encounter : null;
      const transaction=proposal.assignment?assignmentResult(proposal.assignment,before,after,proposal.actions[0]!,
        measureOrderedRecruitment(first,proposal.order),scene):undefined;
      const feedback=transaction?{resolutionObservation:{transaction}}:{};
      const matched = !!actual && matches(actual, proposal.prediction)&&(!proposal.assignment||
        (transaction?.verdicts.receipt==='confirmed'&&!transaction.refuted));
      const balanceResult = assessCompensation(proposal.balance, actual && actual.room === proposal.balanceRoom
        ? [actual.quota, actual.queue.length] : null);
      if (!matched && balanceResult === 'contradicted')
        return { ...feedback,matched: false, seal_prefix: true, reason: 'allocation_balance_contradicted' };
      return { ...feedback,matched, seal_prefix: true, reason: matched ? 'ordered_encounter_confirmed' : 'ordered_encounter_contradicted' };
    },
    record(before, after, command, _first, second, proposal, _index, frames) {
      const piecesSeen = (line: readonly { type: number; value: number }[]) =>
        line.map(piece => [piece.type, piece.value]);
      const refs = { schema: 'sic.queue-observation.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref };
      if (transferObservedEncounter && after.levels_completed > before.levels_completed && proposal.local.interactionRef) {
        scored = { epoch: after.level_epoch, interaction: proposal.local.interactionRef,
          refs: [...proposal.local.evidence.slice(-4), before.observation_ref, after.observation_ref] };
      }
      if (after.levels_completed > before.levels_completed && proposal.finalEncounter) {
        const { room, survivors, types, order } = proposal.finalEncounter;
        const visible = new Set(publicCompletionFrames(before, after, second, frames ?? []));
        let winningLine: readonly { type: number; value: number }[] = [];
        const witness = observedCompletionFrame(frames ?? [], proposal.order[room]!, frame => {
          if (!visible.has(frame)) return false;
          const measured = measureOrderedRecruitment(frame, proposal.order);
          const result = measured?.rooms[room];
          if (!result || measured.current !== room || result.right.length !== 0 || result.left.length !== survivors) return false;
          winningLine = result.left;
          return true;
        });
        if (witness) {
          const palette = before.palette ?? after.palette ?? [];
          const colors = winningLine.map(piece => colorName(piece.value, palette)).join(' → ');
          const projected = types && winningLine.every((piece, i) => piece.type === types[i]);
          return { events: [], resolutionCompletion: witness,
            ...(projected && frames?.[witness.frameIndex] ? { resolutionObservation: { ...refs, room,
              frame: witness.frameIndex, frameDigest: sha256Bytes(new TextEncoder().encode(JSON.stringify(frames[witness.frameIndex]))).slice(0, 16),
              queue: piecesSeen(winningLine), enemy: [], quota: null } } : {}),
            reviewEvidence: `The winning animation shows the opposing queue empty. The controlled survivors read ${colors} from front to back.${projected
              ? ' This matches the projected order.' : order ? ` The projection expected ${order}.` : ' The surviving count matches the projection.'}` };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const scene = measureOrderedRecruitment(second, proposal.order), local = proposal.local;
      const actual = scene ? orderedRecruitmentSummary(scene) as Encounter : null;
      const transaction=proposal.assignment?assignmentResult(proposal.assignment,before,after,command,
        measureOrderedRecruitment(_first,proposal.order),scene):undefined;
      const matched = !!actual && matches(actual, proposal.prediction)&&(!proposal.assignment||
        (transaction?.verdicts.receipt==='confirmed'&&!transaction.refuted));
      state = { ...local, order: proposal.order, count: local.count + 1, stopped: !matched,
        ...(proposal.engage && matched ? { interactionRef: after.observation_ref } : {}),
        evidence: [...local.evidence.slice(-3), after.observation_ref] };
      const palette = after.palette ?? before.palette ?? [];
      const observed = (side: 'left' | 'right') => (scene?.rooms[scene.current]?.[side] as { value: number }[] | undefined)
        ?.map(piece => colorName(piece.value, palette)).join(' → ');
      const order = observed('left');
      const opposing = observed('right');
      const allowance = actual?.quota != null ? ` The board shows ${actual.quota} ${actual.quota === 1 ? 'reinforcement' : 'reinforcements'} available.` : '';
      const next = opposing ? ` The opposing queue reads ${opposing} from front to back.` : '';
      const reviewEvidence = matched && order ? command.action_ref === 'ACTION6'
        ? `The selected piece joined the back. The controlled queue now reads ${order} from front to back.${allowance}${next}`
        : `The next stage began with ${order} from front to back.${allowance}${next}`
        : order && actual ? `The returned encounter is ${actual.room + 1}, with ${order} in the controlled queue.${allowance}${next} The forecast differs from this arrangement, so SIC ends this plan.`
          : 'The returned board leaves the forecast order unverified. SIC ends this plan to measure the new arrangement.';
      const room = scene?.rooms[scene.current];
      return { events: [], reviewEvidence, ...(matched && room && actual ? { resolutionObservation: {
        ...refs, ...(transaction?{transaction}:{}),frame: null, room: actual.room, queue: piecesSeen(room.left),
        enemy: piecesSeen(room.right), quota: actual.quota, phase: actual.phase,
      } } : {}) };
    },
    state: () => ({ ...state, ...(scored ? { scored } : {}) }),
    restore(value: NativeRecord) {
      const { scored: retained, ...local } = structuredClone(value);
      state = local as State;
      scored = retained as typeof scored ?? null;
    },
  };
}


