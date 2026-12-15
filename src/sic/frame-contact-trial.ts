import { sicProbeReset, sicReversibleProbe } from '../logos-engine/v6-native-types.ts';
import {pressureReturnOptions,restoreCircuit} from './pressure-return.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProposal, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { sicNeedId } from './need-identity.ts';
import { dominantColor, openContactProfile, measureContactDiscoveries, type DiscoveryTrial } from './contact-discoveries.ts';
import { actorMatches, planContactExploration, relocateActor, tilePixels, type ExplorationScene } from './contact-exploration.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { measureContactMotion } from './contact-motion.ts';
import { planAlignment } from './alignment-exploration.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { pressurePhases } from './pressure-phases.ts';
import { measureRelease } from './control-questions.ts';
import { bindPressureCircuit, observePressureCircuit, planPressureCircuit, pressureGroupStatus, retainActorWitness,
  type PressureCircuit, type PressureMemory } from './pressure-group-transfer.ts';
import type { ObservedMechanism } from './mechanism-evidence.ts';

export const frameContactTrialId = 'sic_test_opening_sprite_contact';
const aim = 'Test contact between the suspected active actor and the adjacent marked object';
const directions = [
  { action_ref: 'ACTION1', dx: 0, dy: -1 }, { action_ref: 'ACTION2', dx: 0, dy: 1 },
  { action_ref: 'ACTION3', dx: -1, dy: 0 }, { action_ref: 'ACTION4', dx: 1, dy: 0 },
] as const;
const alternatives = ['Actor overlaps the object', 'Actor pushes the object into the next cell', 'Actor stays in place', 'Another visible effect'] as const;

export interface FrameContactTrial {
  readonly actor: NativeBox;
  readonly target: NativeBox;
  readonly highlight: number;
  readonly targetColors: readonly number[];
  readonly distance: number;
  readonly alternatives: typeof alternatives;
  readonly actionRef: typeof directions[number]['action_ref'];
  readonly floor: number;
  readonly dx: number;
  readonly dy: number;
}

function shifted([l, t, r, b]: NativeBox, dx: number, dy: number): NativeBox { return [l + dx, t + dy, r + dx, b + dy]; }
function fits(rows: NativeRows, [l, t, r, b]: NativeBox): boolean {
  return l >= 0 && t >= 0 && b < rows.length && r < (rows[0]?.length ?? 0);
}

export function findFrameContactTrial(rows: NativeRows, palette: readonly string[], allowed: readonly string[], minimumPeers = 1): FrameContactTrial | null {
  const grid = inferFrameRoleGrid(rows);
  const roles = grid && proposeFrameRoles(rows, palette, grid);
  if (!grid || !roles || !roles.cursor || !roles.floor) return null;
  const { floor, cursor } = roles;
  const silhouette = (pixels: NativeRows) => pixels.flat().map(color => color !== floor.color);
  const activeSilhouette = silhouette(cursor.motif.pixels);
  const activeBody = [...cursor.motif.colors].filter(color => color !== floor.color && color !== cursor.highlight);
  // A highlight over the same body colors can be another appearance of the same sprite.
  // Require evidence of a distinct similar actor before trying this opening on its behalf.
  const peers = roles.selectable.filter(motif => motif !== cursor.motif
    && activeBody.every(color => !motif.colors.has(color))
    && silhouette(motif.pixels).every((ink, index) => ink === activeSilhouette[index]));
  if (!activeBody.length || peers.length < minimumPeers) return null;
  const [x, y] = cursor.motif.position;
  const actor: NativeBox = [x, y, x + grid.cellWidthPx - 1, y + grid.cellHeightPx - 1];
  const neighbours = directions.flatMap(({ action_ref, dx, dy }) => {
    const moveX = dx * grid.cellWidthPx, moveY = dy * grid.cellHeightPx;
    const target = shifted(actor, moveX, moveY);
    if (!fits(rows, target)) return [];
    const pixels = cropReturn(rows, target, 1).flat();
    const colors = [...new Set(pixels.filter(color => color !== floor.color))];
    if (!pixels.includes(floor.color) || !colors.length || colors.every(color => color === roles.wall?.color)) return [];
    return [{ actor, target, highlight: cursor.highlight, targetColors: colors, distance: 1, alternatives,
      actionRef: action_ref, floor: floor.color, dx: moveX, dy: moveY }];
  });
  const [candidate] = neighbours;
  return candidate && neighbours.length === 1 && allowed.includes(candidate.actionRef) ? candidate : null;
}

function outcome(trial: FrameContactTrial, before: NativeRows, after: NativeRows): string {
  const sample = (rows: NativeRows, box: NativeBox) => cropReturn(rows, box, 1).flat();
  const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((color, i) => color === b[i]);
  const actorBefore = sample(before, trial.actor), actorAfter = sample(after, trial.actor);
  const targetBefore = sample(before, trial.target), targetAfter = sample(after, trial.target);
  const beyond = shifted(trial.target, trial.dx, trial.dy);
  const moved = fits(after, trial.target) && actorBefore.filter(color => color !== trial.floor).every(color => targetAfter.includes(color));
  if (moved && !same(actorBefore, actorAfter)) {
    if (fits(after, beyond) && !same(targetBefore, sample(before, beyond)) && same(targetBefore, sample(after, beyond))) return 'target_pattern_displaced_one_cell';
    return 'actor_pattern_at_target_cell';
  }
  return same(actorBefore, actorAfter) && same(targetBefore, targetAfter) ? 'actor_and_target_patterns_stayed_in_place' : 'other_visible_contact_return';
}

type FollowUp = Pick<ExplorationScene, 'currentActor' | 'actorMarks' | 'highlight'> & {
  readonly choice: DiscoveryTrial; readonly id: string; readonly circuit?: PressureCircuit;
};
type FollowUpProposal = NativeProposal & { discoveryFollowUp: FollowUp };
type ContactProposal = (NativeProposal & { frameContactTrial: FrameContactTrial }) | FollowUpProposal;
const isFollowUp = (proposal: ContactProposal): proposal is FollowUpProposal => Object.hasOwn(proposal, 'discoveryFollowUp');

function assessFollowUp(state: FollowUp, index: number, first: NativeRows, second: NativeRows,
  goals: readonly NativeBox[] = []): { matched: boolean | null; seal_prefix: boolean; reason: string } {
  const last = index === state.choice.steps.length - 1;
  const destination = state.choice.steps[index]!.position;
  const reached = actorMatches(state, second, destination);
  if (!last) return { matched: reached, seal_prefix: !reached, reason: reached ? 'actor_reached_projected_cell' : 'projected_floor_route_diverged' };
  const { kind, object, objectDestination } = state.choice;
  const from = index ? state.choice.steps[index - 1]!.position : state.currentActor;
  const alignment = state.choice.alignment;
  let reason = reached ? 'actor_observed_on_trial_cell' : 'trial_cell_not_occupied_by_actor';
  if (alignment?.phase === 'probe') {
    const changed = measureChangedRegions(first, second, [from]).totalPixels > 0;
    const arrived = goals.some(goal => !actorMatches(state, first, goal) && actorMatches(state, second, goal));
    reason = arrived ? 'aligned_actor_reached_goal' : changed ? 'aligned_command_produced_visible_effect' : 'aligned_command_produced_no_effect';
  } else if (kind === 'test_control_transfer') {
    reason = tilePixels(second, destination).includes(state.highlight) && !actorMatches(state, second, state.currentActor)
      ? 'control_highlight_transferred' : 'control_transfer_unresolved';
  } else if (object && objectDestination) {
    const moved = reached && measureContactMotion(first, second, from, destination, kind === 'test_pull' ? 'pull' : 'push', object, objectDestination);
    const support = reached && alignment?.supportPattern
      && !samePixels(tilePixels(first, objectDestination), alignment.supportPattern)
      && samePixels(tilePixels(second, objectDestination), alignment.supportPattern)
      && !samePixels(tilePixels(first, object), tilePixels(second, object));
    reason = support ? 'crate_formed_crossing_foothold' : moved ? alignment?.phase === 'position' ? 'target_displaced_by_contact'
      : kind === 'test_pull' ? 'crate_followed_retreating_actor' : 'crate_displaced_by_contact' : 'no_crate_displacement_observed';
  } else if (kind === 'test_mark') {
    if (reached && measureContactMotion(first, second, from, destination, 'push')) {
      return { matched: null, seal_prefix: true, reason: 'target_displaced_by_contact' };
    }
    const changedElsewhere = measureChangedRegions(first, second, [from, destination]).totalPixels > 0;
    reason = changedElsewhere ? reached ? 'mark_entered_and_other_cells_changed' : 'contact_changed_other_cells_without_entry'
      : reached ? 'mark_entered_without_other_cell_changes' : 'mark_not_entered_and_no_other_cell_changed';
  }
  return { matched: null, seal_prefix: true, reason };
}

const samePixels = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((value, i) => value === b[i]);

export function createFrameContactTrial(): NativeFamily<ContactProposal> {
  let exploration: ExplorationScene | null = null;
  let pressureMemory: PressureMemory | null = null;
  let pressureCircuit: PressureCircuit | null = null;
  let mechanisms: readonly ObservedMechanism[] = [];
  const share = (effect: string, observation: NativeObservation, subject: readonly string[], context: readonly string[],
    result: readonly string[], consumesSubject?: true) => {
    if (!exploration) return;
    const fingerprint = JSON.stringify([effect, subject, context, result, exploration.grid.cellWidthPx, exploration.grid.cellHeightPx]);
    if (mechanisms.some(w => JSON.stringify([w.effect, w.subject, w.context, w.result, ...w.footprint]) === fingerprint)) return;
    mechanisms = [...mechanisms, { effect, subject, context, result, epoch: observation.level_epoch, evidence: observation.observation_ref,
      footprint: [exploration.grid.cellWidthPx, exploration.grid.cellHeightPx], ...(consumesSubject ? { consumesSubject } : {}) }];
  };
  const circuitFor = (observation: NativeObservation, rows: NativeRows) => pressureCircuit?.epoch === observation.level_epoch
    ? pressureCircuit : pressureMemory && bindPressureCircuit(pressureMemory, observation, rows);
  const pressureReturn = (follow: FollowUp, index: number, before: NativeObservation, after: NativeObservation,
    rows: NativeRows, next: NativeRows, source:unknown) => {
    const settled = assessFollowUp(follow, index, rows, next);
    if (!pressureMemory || !follow.circuit || !follow.choice.pressure) return { verdict: settled };
    const circuit = pressureCircuit?.epoch === after.level_epoch ? pressureCircuit : follow.circuit;
    const prior = observePressureCircuit(pressureMemory, circuit, rows, before.observation_ref);
    const observed = observePressureCircuit(pressureMemory, circuit, next, after.observation_ref);
    // Only a completed withdrawal can settle a question. A path, a switch
    // of actor or a reset does not constitute a release.
    const trial = follow.choice.pressure.releases?.find(t=>'pressure:'+t.operation===follow.id);
    const site=(i:number)=>circuit.plates[i]!.join(',');
    const occupant=(i:number,c:typeof prior)=>c.held.includes(i)?'weight':c.active.includes(i)?'actor':'empty';
    const forecast=typeof source==='string' && trial && follow.choice.pressure.kind==='contrast' && prior.gate==='open'
      && index===follow.choice.steps.length-1 && prior.active.length===circuit.plates.length
      ? measureRelease(trial,{
        before:source,after:observed.ref,
        sites:circuit.plates.map((_,i)=>({site:site(i),before:occupant(i,prior),after:occupant(i,observed)})),
        released:prior.active.filter(i=>!observed.active.includes(i)).map(site),
        activated:observed.active.filter(i=>!prior.active.includes(i)).map(site),
        effect:circuit.gate.join(','),active:observed.gate==='unresolved'?undefined:observed.gate==='open',
      }) : undefined;
    const measured = trial && forecast ? {...observed,release:{source:trial.question.source,
      operation:trial.operation,forecast}} : observed;
    const changed = prior.gate !== measured.gate || !samePixels(prior.active, measured.active) || !samePixels(prior.held, measured.held);
    const kind = follow.choice.pressure.kind;
    const destination = follow.choice.pressure.destinationPlate;
    const placement = settled.seal_prefix && kind === 'placement' && destination !== undefined
      && measured.held.includes(destination) && !prior.held.includes(destination)
      && follow.choice.object && samePixels(tilePixels(rows, follow.choice.object), pressureMemory.crate)
      && !samePixels(tilePixels(next, follow.choice.object), pressureMemory.crate)
      && actorMatches(follow, next, follow.choice.steps[index]!.position);
    if (!changed && !placement) return { verdict: settled };
    const status = pressureGroupStatus(circuit.plates.length, [...circuit.checks, measured]);
    const reason = `pressure_${placement ? 'placement' : 'contrast'}_${measured.held.length}_${measured.active.length}_${measured.gate}_${status}`;
    return { measured, status, verdict: { matched: status === 'contradicted' ? false : measured.gate === 'unresolved' ? null : true,
      seal_prefix: settled.seal_prefix || status === 'contradicted' || measured.gate === 'unresolved', reason } };
  };
  const family: NativeFamily<ContactProposal> = {
    id: frameContactTrialId,
    stateAfterActionUndo(entry,{cause,observed,restored}){
      if(cause!==sicReversibleProbe||!pressureCircuit||!entry.pressureCircuit)return;
      const recovered=restoreCircuit(pressureCircuit,entry.pressureCircuit as PressureCircuit,
        observed.observation_ref,restored.observation_ref);
      return recovered?{...entry,pressureCircuit:recovered}:undefined;
    },
    stateAfterLevelReset(observation,rows,entry,cause){
      if(cause!==sicProbeReset||!entry||!pressureCircuit?.entry||!pressureMemory||
        observation.frame_hash!==pressureCircuit.entry.hash)return;
      const bound=bindPressureCircuit(pressureMemory,observation,rows);
      if(!bound)return;
      const recovered=restoreCircuit(pressureCircuit,bound,pressureCircuit.checks.at(-1)!.ref,observation.observation_ref);
      return recovered?{...entry,pressureMemory,pressureCircuit:recovered}:undefined;
    },
    observedMechanisms: () => mechanisms.filter(witness => witness.effect !== 'translate_actor'
      || mechanisms.some(role => ['push_object', 'pull_object'].includes(role.effect)
        && witness.subject.join() === role.subject.join())),
    proposeInGroup(group, observation, rows, inputs, remaining) {
      if (group === observedPressureRecoveryGroup
        && (exploration?.epoch !== observation.level_epoch || !exploration.alignment?.traversal) && !circuitFor(observation, rows)) return null;
      return family.propose(observation, rows, inputs, remaining);
    },
    async propose(observation: NativeObservation, rows, _inputs, remaining) {
      if (remaining < 1 || !observation.palette) return null;
      const scene = exploration?.epoch === observation.level_epoch ? exploration : null;
      const actor = scene && relocateActor(scene, rows);
      const refused = (scene?.deferred ?? []).filter(item => item.frameHash === observation.frame_hash).map(item => item.id);
      const limit = Math.min(remaining, maximumCommittedActions);
      const circuit = circuitFor(observation, rows);
      const pressure = pressureMemory && circuit ? planPressureCircuit(pressureMemory, circuit, observation, rows, limit) : null;
      const aligned = actor && scene ? planAlignment({ ...scene, currentActor: actor }, rows, observation.palette, observation.available_action_refs, limit,
        refused.filter(id => id.startsWith('alignment:')).map(id => id.replace(/^alignment:(cargo:)?/, ''))) : null;
      const ordinary = !aligned && actor && scene ? planContactExploration({ ...scene, currentActor: actor,
        attempted: [...scene.attempted, ...refused] }, rows, observation.available_action_refs, limit) : null;
      const candidate = aligned ?? (ordinary && { id: ordinary.objective.id, choice: ordinary.choice });
      const next: FollowUp | null = pressure && circuit ? { id: pressure.id, choice: pressure.choice, circuit,
        currentActor: pressure.scene.currentActor, actorMarks: pressure.scene.actorMarks, highlight: pressure.scene.highlight }
        : candidate && scene && actor ? { id: candidate.id, choice: candidate.choice, currentActor: actor,
          actorMarks: scene.actorMarks, highlight: scene.highlight } : null;
      const trial = !next && observation.revision === 1 ? findFrameContactTrial(rows, observation.palette, observation.available_action_refs) : null;
      if (!trial && !next) return null;
      const ref = observation.observation_ref;
      if (next) {
        const choice = next.choice;
        const evidence = [...new Set([ref, ...(choice.pressure?.roleRefs ?? []), ...(choice.pressure?.returnRefs??[]), ...(choice.pressure?.information?.evidence ?? [])])];
        const pointBinding = choice.point ? await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point,
          { reason: choice.question, evidence: [ref] }) : null;
        const data: NativeCommand['data'] = choice.point ? { x: choice.point[0], y: choice.point[1] } : {};
        const actions = choice.steps.map(step => ({ action_ref: step.action, data }));
        const phases = choice.pressure ? pressurePhases(frameContactTrialId, ref, next.id, choice.pressure, actions) : undefined;
        const objective = { kind: choice.kind, scope: ref.split(':revision:', 1)[0]!,
          subjects: [next.currentActor.join(','), choice.target.join(',')], parentObjective: 'G_official_completion',
          satisfactionContract: 'observe_the_result_of_the_ranked_discovery_trial' };
        const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
        const id = `discovery:${need.id}`;
        return { status: 'proposed', kind: frameContactTrialId, discoveryFollowUp: next, needId: need.id, actions,
          steps: actions.map((action, i) => ({ action, expected_after: i < actions.length - 1 ? { position: choice.steps[i]!.position.slice(0, 2) } : null,
            ...(pointBinding ? { point_binding: pointBinding } : {}) })),
          binding: { observation_ref: ref, level_epoch: observation.level_epoch },
          question: { reason: choice.objective, hypothesis_refs: evidence }, route_refs: phases?.proof ?? [ref],
          ...(phases ? { phasePlan: phases } : {}),
          sicLocalDecision: { strategy: 'P05', objective: { id, label: choice.objective, parent: 'G_official_completion' }, need },
          sicSituationCard: { strategy: 'P05', mode: 'exploration', situation: choice.objective, need: choice.question,
            evidence, agenda: [], members: [next.currentActor, choice.target] },
          compositions: [{ id, observed: false, open_question: choice.question, relations: ['contributes_to:G_official_completion'] }],
          bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: 'G_official_completion', purpose: choice.objective,
            preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
      }
      if (!trial) return null;
      const action = { action_ref: trial.actionRef, data: {} };
      const objective = { kind: 'measure_adjacent_sprite_contact', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['suspected_active_actor', 'adjacent_marked_object'], parentObjective: 'G_official_completion',
        satisfactionContract: 'observe_the_effect_of_one_directional_contact_probe' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence: [ref] };
      const id = `opening-contact:${need.id}`;
      return { status: 'proposed', kind: frameContactTrialId, frameContactTrial: trial, needId: need.id, actions: [action],
        steps: [{ action, expected_after: null }], binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        question: { reason: aim, hypothesis_refs: [ref] }, route_refs: [ref],
        sicLocalDecision: { strategy: 'P05', objective: { id, label: aim, parent: 'G_official_completion' }, need },
        sicSituationCard: { strategy: 'P05', mode: 'exploration', situation: aim, need: aim, evidence: [ref], agenda: [], members: [trial.actor, trial.target] },
        compositions: [{ id, observed: false, open_question: aim, relations: ['contributes_to:G_official_completion'] }],
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: 'G_official_completion', purpose: aim,
          preconditions: {}, preserve_refs: [], evidence: [ref], actions: [action], outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (isFollowUp(proposal)) {
        const next = proposal.discoveryFollowUp;
        const from = index === 0 ? next.currentActor : next.choice.steps[index - 1]?.position;
        const admitted = Boolean(from && proposal.binding?.level_epoch === observation.level_epoch
          && (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && actorMatches(next, packet.frame_rows, from));
        return { admitted, reason: admitted ? 'actor_observed_on_ranked_trial_route' : 'trial_route_actor_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'bright_actor_and_adjacent_mark_bound_on_current_frame' : 'opening_contact_observation_changed' };
    },
    after(proposal, index, before, after, rows, next,_frames,undoAvailable,controls) {
      if (isFollowUp(proposal)) {
        if (before.level_epoch !== after.level_epoch) return { matched: null, seal_prefix: true, reason: 'official_boundary' };
        if (proposal.discoveryFollowUp.circuit) {
          const follow=proposal.discoveryFollowUp;
          const result=pressureReturn(follow,index,before,after,rows,next,proposal.binding?.observation_ref);
          if(controls && pressureMemory && result.measured && follow.choice.pressure?.kind==='contrast' &&
             index===follow.choice.steps.length-1 && result.verdict.matched===true){
            const returnReview=pressureReturnOptions(pressureMemory,follow.circuit!,before,after,rows,next,
              result.measured,undoAvailable===true,controls.reset,controls.budget,follow.choice.steps[index]!.action);
            if(returnReview)return {...result.verdict,seal_prefix:true,returnReview};
          }
          return result.verdict;
        }
        return assessFollowUp(proposal.discoveryFollowUp, index, rows, next, exploration?.alignment?.goals);
      }
      const reason = before.level_epoch === after.level_epoch ? outcome(proposal.frameContactTrial, rows, next) : 'official_boundary';
      return { matched: null, seal_prefix: true, reason };
    },
    record(before, after, _command, rows, next, proposal, index, frames) {
      if (isFollowUp(proposal)) {
        if (before.level_epoch !== after.level_epoch) return { events: [] };
        const follow = proposal.discoveryFollowUp;
        if (follow.circuit && follow.choice.pressure) {
          const check = pressureReturn(follow, index, before, after, rows, next, proposal.binding?.observation_ref);
          const prior = pressureCircuit?.epoch === after.level_epoch ? pressureCircuit : follow.circuit;
          const refused = ['projected_floor_route_diverged', 'trial_cell_not_occupied_by_actor',
            'no_crate_displacement_observed', 'control_transfer_unresolved'].includes(check.verdict.reason);
          const opening = check.measured?.gate==='open' && prior.entry && !prior.openedIn
            ? {openedIn:after.revision-prior.entry.revision} : {};
          pressureCircuit = { ...prior, ...opening, checks: check.measured ? [...prior.checks, check.measured] : prior.checks,
            refused: refused ? [...prior.refused.filter(item => item.hash === after.frame_hash),
              { key: follow.id.slice('pressure:'.length), hash: after.frame_hash }] : prior.refused };
          return { events: check.measured ? [{ kind: 'observed_same_color_pressure_group', rule: 'all_matching_plates_held',
            verdict: pressureGroupStatus(prior.plates.length, pressureCircuit.checks), ...check.measured, prior: before.observation_ref }] : [] };
        }
        if (!exploration) return { events: [] };
        const result = assessFollowUp(follow, index, rows, next, exploration.alignment?.goals);
        const from = index ? follow.choice.steps[index - 1]!.position : follow.currentActor;
        const to = follow.choice.steps[index]!.position;
        const actor = tilePixels(rows, from);
        const tint = dominantColor(actor, [exploration.floor, exploration.highlight]);
        const colors = (pixels: readonly number[]) => pixels.map(ink => after.palette?.[ink] ?? String(ink));
        const crossing = exploration.alignment?.crossing;
        const subject = tint === undefined ? [] : [...colors([tint]),
          actor.map(pixel => pixel === tint || pixel === exploration!.highlight ? 1 : 0).join('')];
        const axis = [(to[0] - from[0]) / exploration.grid.cellWidthPx, (to[1] - from[1]) / exploration.grid.cellHeightPx];
        if (subject.length && directions.some(dir => dir.action_ref === _command.action_ref && dir.dx === axis[0] && dir.dy === axis[1])
          && actorMatches(follow, next, to) && !actorMatches(follow, next, from)) {
          share('translate_actor', after, subject, [_command.action_ref], axis.map(String));
        }
        if (subject.length && crossing && follow.choice.object && samePixels(tilePixels(rows, follow.choice.object), crossing.loosePiece)) {
          if (['crate_displaced_by_contact', 'crate_formed_crossing_foothold'].includes(result.reason) && follow.choice.kind === 'test_push') {
            share('push_object', after, subject, colors(crossing.loosePiece), []);
          }
          if (result.reason === 'crate_followed_retreating_actor') share('pull_object', after, subject, colors(crossing.loosePiece), []);
          if (result.reason === 'crate_formed_crossing_foothold') {
            share('replace_surface', after, colors(crossing.loosePiece), colors([crossing.surface]), colors(crossing.transformed), true);
          }
        }
        if (pressureMemory && follow.choice.object && samePixels(tilePixels(rows, follow.choice.object), pressureMemory.crate)) {
          const role = result.reason === 'crate_followed_retreating_actor' ? 'pull'
            : ['crate_displaced_by_contact', 'crate_formed_crossing_foothold'].includes(result.reason) && follow.choice.kind === 'test_push' ? 'push' : null;
          const from = index ? follow.choice.steps[index - 1]!.position : follow.currentActor;
          if (role) pressureMemory = retainActorWitness(pressureMemory, role, tilePixels(rows, from), after.observation_ref);
        }
        const destination = follow.choice.steps[index]!.position;
        const switched = result.reason === 'control_highlight_transferred';
        const actorMarks = switched ? tilePixels(next, destination).flatMap((color, at) => color === exploration!.floor ? [] : [{index: at, color}])
          : exploration.actorMarks;
        const currentActor = switched ? destination : relocateActor({ ...exploration, currentActor: destination }, next) ?? exploration.currentActor;
        const phase = follow.choice.alignment?.phase;
        const footholds = result.reason === 'crate_formed_crossing_foothold' && follow.choice.objectDestination
          ? [...exploration.footholds, follow.choice.objectDestination]
          : !phase && follow.choice.kind === 'test_crossing' && result.reason === 'actor_observed_on_trial_cell'
            ? [...exploration.footholds, destination] : exploration.footholds;
        const needsNewApproach = result.reason === 'projected_floor_route_diverged'
          || Boolean(phase && ['no_crate_displacement_observed', 'control_transfer_unresolved', 'trial_cell_not_occupied_by_actor'].includes(result.reason));
        let alignment = exploration.alignment;
        if (alignment && result.seal_prefix) {
          const push = result.reason === 'target_displaced_by_contact', pull = result.reason === 'crate_followed_retreating_actor';
          if (!phase && (push || pull) && after.palette) {
            const from = index ? follow.choice.steps[index - 1]!.position : follow.currentActor;
            const actor = tilePixels(rows, from);
            const color = dominantColor(actor, [exploration.floor, exploration.highlight]);
            if (color !== undefined) {
              const role = { color, ink: actor.filter(pixel => pixel === color).length, highlight: exploration.highlight };
              const pixels = cropReturn(rows, follow.choice.target, 1);
              const sides = openContactProfile(pixels, exploration.floor, after.palette);
              if (push && sides.length) alignment = { ...alignment, mark: { pattern: pixels.flat(), sides }, pusher: role };
              if (pull) alignment = { ...alignment, puller: role };
            }
          }
          if (phase === 'probe' && !needsNewApproach) {
            const reachedGoal = result.reason === 'aligned_actor_reached_goal'
              && alignment.goals.some(goal => samePixels(goal, currentActor)) && !samePixels(currentActor, destination);
            alignment = { ...alignment, probes: [...(alignment.probes ?? []), follow.id.slice('alignment:probe:'.length)],
              ...(reachedGoal && follow.choice.alignment ? { traversal: { side: follow.choice.alignment.side, from: destination, to: currentActor } } : {}) };
          }
        }
        exploration = { ...exploration, currentActor, actorMarks, footholds, ...(alignment ? { alignment } : {}),
          attempted: !phase && result.seal_prefix && !needsNewApproach ? [...exploration.attempted, follow.id] : exploration.attempted,
          deferred: needsNewApproach ? [...(exploration.deferred ?? []).filter(item => item.id !== follow.id),
            { id: follow.id, frameHash: after.frame_hash }] : exploration.deferred ?? [] };
        return { events: result.seal_prefix ? [{ kind: 'observed_exploration_trial', objective: follow.id, result: result.reason,
          before: before.observation_ref, after: after.observation_ref }] : [] };
      }
      const result = before.level_epoch === after.level_epoch ? outcome(proposal.frameContactTrial, rows, next) : 'official_boundary';
      const discoveries = before.level_epoch === after.level_epoch && after.palette ? measureContactDiscoveries(rows, next, frames,
        after.palette, after.available_action_refs, proposal.frameContactTrial) : null;
      const crossing = discoveries?.crossings[0];
      if (discoveries && crossing && result === 'actor_pattern_at_target_cell') {
        pressureMemory = { epoch: after.level_epoch, plate: tilePixels(rows, proposal.frameContactTrial.target), crate: crossing.loosePiece,
          floor: discoveries.floor, highlight: proposal.frameContactTrial.highlight,
          grid: discoveries.grid, plateRef: after.observation_ref };
      }
      exploration = discoveries ? { agenda: discoveries.agenda, grid: discoveries.grid, floor: discoveries.floor,
        currentActor: discoveries.currentActor, actorMarks: discoveries.actorMarks, highlight: proposal.frameContactTrial.highlight,
        epoch: after.level_epoch, attempted: [], footholds: [],
        ...(discoveries.crossings[0] && discoveries.destinations.length ? { alignment: {
          crossing: discoveries.crossings[0], goals: discoveries.destinations.flatMap(goal => goal.boxes),
        } } : {}) } : null;
      return { events: [{ kind: 'observed_opening_sprite_contact', before: before.observation_ref, after: after.observation_ref, result }] };
    },
    state: () => ({ exploration, pressureMemory, pressureCircuit, mechanisms }),
    restore(value) {
      exploration = (value.exploration as ExplorationScene | undefined) ?? null;
      pressureMemory = (value.pressureMemory as PressureMemory | undefined) ?? null;
      pressureCircuit = (value.pressureCircuit as PressureCircuit | undefined) ?? null;
      mechanisms = (value.mechanisms as readonly ObservedMechanism[] | undefined) ?? [];
    },
  };
  return family;
}
