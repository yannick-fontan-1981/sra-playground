import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { programWorld } from '../logos-engine/v6-program-composition-access.ts';
import { programFullMatch } from '../logos-engine/v6-program-respondent-observations.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { collectionValues, matchesCollectionEdit, measureCollection } from './collection-experiment.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { sicNeedId } from './need-identity.ts';
import { programTrialDisplayMatches } from './program-contact-trial.ts';
import { chooseObservedProgram, chooseRespondentProgram, learnObservedProgram, learnRespondentContext, observedRespondentTurn, verifyObservedProgram, wordBounds,
  type ProgramChoice, type ProgramEdit, type ProgramWitness, type RetainedProgram } from './observed-program-continuation.ts';
import type { ProgramBody, RespondentContext, ScheduledProgramStep } from './respondent-program-planner.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { collectionEditRationale, composedProgramRationale } from './choice-program-rationales.ts';

export const markedCollectionId = 'sic_marked_collection';
export const markedCollectionStrategies = {
  remove_marked_member: 'Test removing the marked member',
  insert_marked_contribution: 'Test inserting the marked contribution',
  run_edited_collection: 'Test the edited collection with the available command',
  bind_program_bearer: 'Add a known operator to identify which piece carries the program',
  compose_observed_program: 'Add the next operator in the program projected on the visible board',
  remove_program_operator: 'Remove the top operator to prepare the next program at an editing site',
  probe_respondent_programs: 'Run two opposite operators to return to the editing site and observe the other programs',
  run_verified_program: 'Run the current program and compare the resulting positions and stacks',
} as const;
const graph = compileStrategyGraph({ id: 'test_effect_of_editing_a_collection', version: 1, order: 'FALLBACK',
  priorities: ['remove_marked_member', 'insert_marked_contribution', 'run_edited_collection'],
  strategies: {
    remove_marked_member: [{ fact: 'pairedMarks', expected: true, label: 'Both a collection member and a possible contribution are marked' }],
    insert_marked_contribution: [{ fact: 'markedControl', expected: true, label: 'A control remains marked and no collection member is marked' }],
    run_edited_collection: [{ fact: 'editedCollection', expected: true, label: 'The last edit was confirmed, no marks remain, and just one non-point command is available' }],
  },
}, ['pairedMarks', 'markedControl', 'editedCollection']);

type Strategy = keyof typeof markedCollectionStrategies;
type State = { epoch: number; edit: string | null; stopped: boolean; count: number; samples?: ProgramEdit[];
  program?: ProgramWitness; retained?: RetainedProgram; respondents?: RespondentContext; scheduled?: ScheduledProgramStep[] };
type Proposal = NativeProposal & { strategy: Strategy; expected: number[] | null; needId: string; followUp?: ProgramChoice;
  editFocus?: readonly NativeBoardFocus[] };
const empty = (epoch = 0): State => ({ epoch, edit: null, stopped: false, count: 0 });

function layerCount(count: number) {
  return `${count} ${count === 1 ? 'layer' : 'layers'}`;
}

function instructionMovement(dx: number, dy: number) {
  const vertical = dy < 0 ? 'up' : dy > 0 ? 'down' : '';
  const horizontal = dx < 0 ? 'left' : dx > 0 ? 'right' : '';
  return [vertical, horizontal].filter(Boolean).join(' and ');
}

function editAndRunCount(cost: { edits: number; runs: number }) {
  const edit = cost.edits === 1 ? 'edit' : 'edits', runs = cost.runs === 1 ? 'run' : 'runs';
  return `${cost.edits} ${edit} and ${cost.runs} ${runs}`;
}

function commandCost(choice: ProgramChoice) {
  const cost = choice.searchCost;
  if (!cost) return '';
  return ` It takes ${editAndRunCount(cost)} in the model. ${cost.deadlineReached
    ? 'This was the cheapest option found before the search paused.' : 'This costs the fewest commands among the sequences SIC checked.'}`;
}

function programAlternatives(choice: ProgramChoice, witness: ProgramWitness, available: readonly string[]) {
  const chosen = choice.searchCost;
  if (!chosen) {
    if (choice.kind === 'bind_program_bearer') return [{ id: 'Run the empty sequence', applicability: 'applicable', result: 'no_plan',
      reason: 'The display has no instructions. An empty run cannot reveal which stack carries the mark from a known operator.' }];
    if (choice.prepareReturnProbe) {
      const move = witness.model.moves.find((entry: { label: number }) => entry.label === choice.word.at(-1))?.vectors[0];
      const direction = move && instructionMovement(move[0], move[1]);
      if (direction) return [{ id: 'Run the single instruction', applicability: 'applicable', result: 'lower_priority',
        reason: `The current instruction would move the controlled stack ${direction} away from the editing site. Adding the measured reverse move lets the same run end at the starting site.` }];
    }
    if (choice.region && choice.contactTrial?.destination) {
      return [{ id: 'Run the sequence before editing it', applicability: 'applicable', result: 'no_plan',
        reason: 'The model projects the current instructions stopping before the neighbouring stack reaches the unfamiliar tile. The added instruction prepares that contact test.' }];
    }
    const nextRun = choice.scheduled?.findIndex(step => step.kind === 'execute') ?? -1;
    if (choice.region && nextRun >= 0) {
      const edits = nextRun + 1;
      return [{ id: 'Run the sequence before editing it', applicability: 'applicable', result: 'lower_priority',
        reason: `The next checked run depends on ${edits} remaining ${edits === 1 ? 'edit' : 'edits'}, including this one. Running now would use different instructions.` }];
    }
    if (!choice.region && choice.sceneMembers.length && available.includes('ACTION6') && (choice.respondentProbe || choice.scheduled)) {
      return [{ id: 'Change the top instruction before running', applicability: 'applicable', result: 'lower_priority',
        reason: choice.respondentProbe ? 'The two current moves are the measured pair that returns the controlled stack to its editing site. An edit would change the pair being tested.'
          : 'The current sequence already matches the next projected run. Editing it would change the instructions used for the forecast.' }];
    }
    return [];
  }
  return (choice.searchAlternatives ?? []).map(({ region, checked, cost }) => {
    const id = region ? `Add the instruction at board position (${Math.floor((region[0] + region[2]) / 2)}, ${Math.floor((region[1] + region[3]) / 2)})`
      : 'Run the current sequence';
    if (!cost) return { id, applicability: 'applicable', result: 'no_plan', reason: `SIC found no complete reduction of the neighbouring stacks in the ${checked} ${checked === 1 ? 'sequence checked' : 'sequences checked'} from this first command.` };
    const comparison = cost.edits + cost.runs > chosen.edits + chosen.runs ? 'The selected sequence takes fewer commands.'
      : cost.edits > chosen.edits ? 'The selected sequence uses fewer edits at the same total cost.'
        : 'Both sequences have the same cost. The selected sequence comes first in the search order.';
    return { id, applicability: 'applicable', result: 'lower_priority',
      reason: `The cheapest sequence found from this command takes ${editAndRunCount(cost)}. ${comparison}` };
  });
}

function editorPosition([l, t, r, b]: NativeBox) {
  return boardPixelLocation(Math.floor((l + r) / 2), Math.floor((t + b) / 2));
}

const stackSite = ([x, y]: readonly number[]) => boardPixelLocation(x!, y!);
const totalLayers = (stacks: readonly ProgramBody[]) => stacks.reduce((sum, stack) => sum + stack.word.length, 0);

function otherStacksAtStart(choice: ProgramChoice, witness: ProgramWitness, board: NativeRows): ProgramBody[] {
  return programWorld(board, witness.model).filter(stack => {
    const bounds = wordBounds(stack, witness.model);
    return choice.affected.some(box => box.every((value, index) => value === bounds[index]));
  }) as ProgramBody[];
}

function layersAtSite(stacks: readonly ProgramBody[], [x, y]: readonly number[]) {
  return stacks.find(({ base }) => base[0] === x && base[1] === y)?.word.length ?? 0;
}

function roundPurpose(choice: ProgramChoice) {
  if (!choice.roundBase || !choice.closedRound) return undefined;
  const { initialLayers, minimumReduction, editCount } = choice.closedRound;
  const endingLayers = initialLayers - minimumReduction;
  const site = stackSite(choice.roundBase);
  if (!choice.region) return `Run the prepared sequence. The forecast uses ${layerCount(initialLayers)} before editing. It predicts at most ${endingLayers} remaining as the controlled stack returns to ${site}.`;
  const edit = editCount - (choice.scheduled?.filter(step => step.kind !== 'execute').length ?? 0);
  return `Edit ${edit} of ${editCount}. Of the sequences checked, this left the fewest layers in its least favorable forecast (${endingLayers} of ${initialLayers}) and returned to ${site} for more edits.`;
}

function editReason(choice: ProgramChoice, witness: ProgramWitness) {
  if (choice.kind === 'bind_program_bearer') return 'The sequence is empty. This control has produced a measured move before. Adding its mark gives SIC a pattern to look for on the stack that carries the sequence.';
  if (choice.prepareReturnProbe) return 'This instruction reverses the movement already in the sequence. After both run, SIC can compare the other stacks while keeping the same editing site.';
  const label = choice.word[0];
  const move = witness.model.moves.find((item: { label: number }) => item.label === label);
  const vector = move?.vectors.length === 1 ? move.vectors[0] : undefined;
  const direction = vector && instructionMovement(vector[0], vector[1]);
  const site = editorPosition(choice.region!);
  if (choice.contactTrial?.destination) {
    const destination = editorPosition(choice.contactTrial.destination);
    if (choice.contactTrial.pending) return `Add the unfamiliar instruction at ${site}. Running the prepared sequence will test whether a neighbouring stack moves toward the tile at ${destination}.`;
    const change = direction ? `Add the instruction at ${site} to move the controlled stack ${direction} during the run.`
      : `Add the instruction at ${site} to prepare the contact.`;
    return `${change} The planned test asks whether the neighbouring stack can reach the tile at ${destination}. Its effect is still open.`;
  }
  if (choice.roundBase) {
    const edit = choice.kind === 'remove_program_operator' ? 'Remove the top instruction.'
      : direction ? `Add the move ${direction} for the run.` : `Add the instruction at ${site} for the run.`;
    return `${edit} ${roundPurpose(choice) ?? 'The planned run is meant to reduce the other stacks and bring the controlled stack back to the editing site.'}`;
  }
  if (choice.markedTerrain) return 'This edit is part of a sequence that keeps the controlled stack on measured support while approaching the unfamiliar tile with another stack.';
  if (choice.kind === 'remove_program_operator') return 'The existing top instruction differs from the sequence SIC projected. This edit keeps the shared instructions below it.';
  const effect = label === witness.model.interaction.label
    ? `Add the instruction at ${site} that can reduce a neighbouring stack on contact when run.`
    : `Add the instruction at ${site} to move the controlled stack${direction ? ` ${direction}` : ''} toward a neighbouring stack during the run.`;
  return effect + commandCost(choice);
}

function executeReason(choice: ProgramChoice) {
  if (choice.respondentProbe) return 'The two measured moves cancel. SIC can observe what the other stacks do during the run and still be able to edit the sequence from the starting site.';
  if (choice.contactTrial?.destination) return `The sequence brings the stacks into contact. Run it to see whether the unfamiliar instruction moves the neighbouring stack toward the tile at ${editorPosition(choice.contactTrial.destination)}.`;
  if (choice.roundBase) return roundPurpose(choice) ?? 'The remaining forecasts agree on reducing the other stacks and returning to the editing site.';
  if (choice.markedTerrain) return 'The edited sequence can run while keeping the controlled stack on measured support. Check which of the projected reactions to the unfamiliar tiles occurs.';
  if (choice.respondents?.length) return 'The sequence matches the planned instructions. Its projected run accounts for the observed responses of the other stacks.';
  return `The current sequence already approaches and reduces the neighbouring stacks in the model. Running it needs no further edits.${commandCost(choice)}`;
}

function programEffect(choice: ProgramChoice, observation: boolean, board?: NativeRows, witness?: ProgramWitness, before?: NativeRows) {
  const prefix = observation ? 'SIC found' : 'Look for';
  if (choice.region) {
    const edited = observation ? `The instruction display now has ${layerCount(choice.word.length)}.`
      : `Check that the instruction display has ${layerCount(choice.word.length)} after the edit.`;
    const anchor = choice.next && boardPixelLocation(choice.next[0]!, choice.next[1]!);
    return anchor ? `${edited} The controlled stack ${observation ? 'stayed' : 'should stay'} at its editing position at ${anchor}.` : edited;
  }
  if (choice.respondentProbe) return `${prefix} the controlled stack back at the editing site.${observation ? '' : ' Compare both the positions and the sequences carried by the other stacks.'}`;
  if (choice.contactTrial?.destination) return `${prefix} a change in the neighbouring stack at or toward the unfamiliar tile. The tile’s effect is open.`;
  if (!observation && choice.roundBase && choice.closedRound) {
    const { initialLayers, minimumReduction } = choice.closedRound;
    return `Check that the controlled stack returns to ${stackSite(choice.roundBase)} and at most ${layerCount(initialLayers - minimumReduction)} remain across the other stacks.`;
  }
  if (choice.forecast) {
    const counts = choice.forecast.map(({ remaining }) => remaining);
    if (counts.every(remaining => remaining === 0)) return `${prefix} the controlled stack at its projected stop. ${observation
      ? 'No targeted stack remained at its original position.' : 'Check that no targeted stack remains at its original position.'}`;
    return `${prefix} the controlled stack at its projected stop and ${counts.length === 1 ? `${layerCount(counts[0]!)} left on the other stack`
      : `the projected counts on the other stacks (${counts.map(layerCount).join(', ')})`}.`;
  }
  if (choice.respondents?.length) {
    const turn = board && witness ? observedRespondentTurn(choice, witness, board) : undefined;
    const position = choice.roundBase ? 'the editing site' : 'its projected stop';
    if (turn) {
      const { targets } = turn;
      const controlled = `The controlled stack ${choice.roundBase ? 'returned to its editing site' : 'reached its projected stop'} at ${stackSite(turn.base)}.`;
      const initial = before && witness ? otherStacksAtStart(choice, witness, before) : undefined;
      const beforeLayers = initial && totalLayers(initial);
      const afterLayers = totalLayers(targets);
      const changed = initial?.filter(stack => layersAtSite(targets, stack.base) !== stack.word.length);
      const round = choice.closedRound;
      if (round && beforeLayers !== undefined && beforeLayers !== round.initialLayers) {
        const difference = changed?.find(stack => {
          const remaining = layersAtSite(targets, stack.base);
          return remaining > 0 && remaining < stack.word.length;
        });
        const measured = `The forecast used ${layerCount(round.initialLayers)} before editing. SIC counted ${beforeLayers} just before the run and ${afterLayers} at the return.`;
        const site = difference ? ` At ${stackSite(difference.base)}, ${difference.word.length} layers became ${layersAtSite(targets, difference.base)}.` : '';
        return `${controlled} ${measured}${site}`;
      }
      const totals = beforeLayers !== undefined && beforeLayers !== afterLayers
        ? ` The other stacks went from ${layerCount(beforeLayers)} to ${layerCount(afterLayers)} in total.` : '';
      const result = controlled + totals;
      if (targets.length === 0) return `${result} No other stack was visible in the measured field.`;
      if (changed?.length === 1) {
        const source = changed[0]!;
        const remaining = layersAtSite(targets, source.base);
        if (remaining > 0) return `${result} At ${stackSite(source.base)}, the stack went from ${layerCount(source.word.length)} to ${layerCount(remaining)}.`;
        if (targets.length === 1) {
          const found = targets[0]!;
          return `${result} No stack remained at ${stackSite(source.base)}. Observed ${layerCount(found.word.length)} at ${stackSite(found.base)}.`;
        }
      }
      if (targets.length > 3) return `${result} SIC measured ${layerCount(afterLayers)} across ${targets.length} other stacks.`;
      const sites = targets.map(stack => `${layerCount(stack.word.length)} at ${stackSite(stack.base)}`);
      return `${result} Observed ${new Intl.ListFormat('en').format(sites)}.`;
    }
    return `${prefix} the controlled stack at ${position} and one of the projected arrangements of the other stacks.`;
  }
  return `${prefix} the recorded pattern on the controlled stack.`;
}

function programReturns(first: NativeRows, frames: readonly NativeRows[], witness: ProgramWitness, choice?: ProgramChoice) {
  const { model } = witness;
  if (choice?.contactTrial || choice && verifyObservedProgram(choice, witness, first)) return undefined;
  const finish = choice ? frames.find(frame => verifyObservedProgram(choice, witness, frame))
    : frames[model.interaction.evidence.at(-1)?.packet_index as number];
  if (!finish) return undefined;
  const regions = [first, finish].flatMap(frame => programWorld(frame, model).map(stack => wordBounds(stack, model))) as NativeBox[];
  if (!regions.length) return undefined;
  const bounds = encloseReturnRegions(regions[0]!, regions.slice(1));
  return observedCompletionFrame(frames, bounds, frame => frame === finish);
}

function contactReturn(first: NativeRows, frames: readonly NativeRows[], witness: ProgramWitness, choice: ProgramChoice) {
  const destination = choice.contactTrial?.destination, source = choice.affected[0];
  if (!destination || !source || choice.affected.length !== 1) return undefined;
  const { model } = witness;
  const candidates = programWorld(first, model).filter(stack => wordBounds(stack, model).every((value, i) => value === source[i]));
  if (candidates.length !== 1) return undefined;
  const target = candidates[0]!, landing = destination.slice(0, 2);
  if (programFullMatch(first, model, landing, target.word)) return undefined;
  const bounds = encloseReturnRegions(source, [destination]);
  const stillOnBoard = (frame: NativeRows) => programTrialDisplayMatches(choice, frame);
  const leftSource = (frame: NativeRows) => !programFullMatch(frame, model, target.base, target.word);
  const arrival = observedCompletionFrame(frames, bounds,
    frame => stillOnBoard(frame) && leftSource(frame) && programFullMatch(frame, model, landing, target.word));
  if (arrival) return { proof: arrival, observed: 'The neighbouring stack is visible on the unfamiliar tile. The old stack pattern is gone from its original position.' };
  const sameWord = (stack: ReturnType<typeof programWorld>[number]) => stack.word.length === target.word.length
    && (stack.word as number[]).every((label, index) => label === target.word[index]);
  const distance = (base: number[]) => Math.abs(base[0]! - landing[0]!) + Math.abs(base[1]! - landing[1]!);
  if (programWorld(first, model).filter(sameWord).length === 1) for (const frame of frames) {
    if (!stillOnBoard(frame) || !leftSource(frame)) continue;
    const visible = programWorld(frame, model).filter(sameWord);
    if (visible.length !== 1 || distance(visible[0]!.base) >= distance(target.base)) continue;
    const evidenceBounds = encloseReturnRegions(bounds, [wordBounds(visible[0]!, model)]);
    const proof = observedCompletionFrame(frames, evidenceBounds, candidate => candidate === frame);
    if (proof) return { proof, observed: 'The same stack pattern appears closer to the unfamiliar tile and is gone from its original position. The tile’s effect is still open.' };
  }
  const departure = frames.find((frame, index) => {
    const next = frames[index + 1];
    return next && stillOnBoard(frame) && stillOnBoard(next) && leftSource(frame) && leftSource(next);
  });
  const proof = departure && observedCompletionFrame(frames, bounds, frame => frame === departure);
  return proof ? { proof, observed: 'The neighbouring stack’s pattern is gone from its original position in the animation. The exact path of the stack and the tile’s effect are still open.' } : undefined;
}

async function programProposal(observation: NativeObservation, rows: NativeRows, witness: ProgramWitness, choice: ProgramChoice): Promise<Proposal> {
  const ref = observation.observation_ref, parent = 'G_official_completion';
  const evidence: [string, ...string[]] = [ref, ...witness.evidence.filter(value => value !== ref)];
  const label = choice.contactTrial?.destination ? choice.region ? 'Prepare an instruction for the contact test'
    : 'Test whether the new instruction moves a neighbouring stack toward the unfamiliar tile'
    : choice.roundBase ? choice.kind === 'run_verified_program'
      ? 'Compare the respondent turns and verify the return to the editing site'
      : 'Prepare a round that reduces a respondent stack and returns to the editing site'
    : choice.markedTerrain ? choice.kind === 'run_verified_program'
      ? 'Run the program and compare the response to the projected route past the unfamiliar tiles'
      : 'Prepare a program that leaves the controlled stack on measured support while the other stack approaches an unfamiliar tile'
      : markedCollectionStrategies[choice.kind];
  const objective = { kind: 'compose_publicly_observed_operators', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['ordered_program', 'controlled_piece', 'reachable_surface'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_public_program_projection' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const id = `marked-collection:${need.id}`, actions = [choice.action];
  const point = choice.region && [Number(choice.action.data.x), Number(choice.action.data.y)] as NativePoint;
  const pointBinding = point && await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
  const alternatives = programAlternatives(choice, witness, observation.available_action_refs);
  const selectedMove = witness.model.moves.find((entry: { label: number }) => entry.label === choice.word[0]);
  const nextRun = choice.scheduled?.findIndex(step => step.kind === 'execute') ?? -1;
  const choiceRationale = composedProgramRationale({ kind: choice.kind, edit: !!choice.region,
    word: choice.word, layersBefore: choice.sceneMembers.length, affectedStacks: choice.affected.length,
    measuredMove: selectedMove?.vectors.length === 1 ? selectedMove.vectors[0] : undefined,
    interaction: choice.word[0] === witness.model.interaction.label,
    prepareReturnProbe: choice.prepareReturnProbe, respondentProbe: !!choice.respondentProbe,
    ...(choice.contactTrial?.destination ? { contact: { destination: [
      Math.floor((choice.contactTrial.destination[0] + choice.contactTrial.destination[2]) / 2),
      Math.floor((choice.contactTrial.destination[1] + choice.contactTrial.destination[3]) / 2)], pending: choice.contactTrial.pending } } : {}),
    markedTerrain: choice.markedTerrain?.length,
    ...(choice.roundBase && choice.closedRound ? { round: { base: choice.roundBase, ...choice.closedRound } } : {}),
    respondentForecasts: choice.respondents?.length, ...(nextRun >= 0 ? { editsBeforeRun: nextRun + 1 } : {}),
    remainingLayers: choice.forecast?.map(stack => stack.remaining), cost: choice.searchCost, alternatives: choice.searchAlternatives,
  }, evidence);
  return { status: 'proposed', kind: markedCollectionId, actions, strategy: choice.kind, expected: null, needId: need.id, followUp: choice,
    steps: [{ action: choice.action, expected_after: choice.respondents ?? choice.respondentProbe?.origin ?? null,
      resolutionExplanation: { why: choice.region ? editReason(choice, witness) : executeReason(choice), expected: programEffect(choice, false), evidence,
        choice: choiceRationale,
        ...(alternatives.length ? { alternatives } : {}) },
      ...(pointBinding ? { point_binding: pointBinding } : {}) }],
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    sicSituationCard: { strategy: choice.kind, need: 'Reach the remaining pieces with the observed program operators',
      mode: choice.kind === 'bind_program_bearer' ? 'assimilation'
        : choice.respondentProbe || choice.contactTrial || choice.markedTerrain ? 'exploration' : 'solving',
      situation: label, agenda: [], evidence,
      members: choice.sceneMembers, addressedRegion: choice.region, actor: choice.actor, affected: choice.affected,
      ...(choice.markedTerrain ? { markedTerrain: choice.markedTerrain, terrainEffect: 'unverified' } : {}),
      ...(choice.contactTrial?.destination ? { contactDestination: choice.contactTrial.destination } : {}) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
    sicLocalDecision: { strategy: choice.kind, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
}

export function createSicMarkedCollection(): NativeFamily<Proposal> {
  let state = empty();
  return {
    id: markedCollectionId,
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      const scoped = state.epoch === observation.level_epoch && !!state.program;
      if ((group === observedMechanicsGroup) !== scoped) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const local = state.epoch === observation.level_epoch ? state : empty(observation.level_epoch);
      if (local.stopped || local.count >= (local.program?.continued ? 32 : 12)) return null;
      if (local.program?.epoch === observation.level_epoch) {
        const deadline = Math.min(execution?.deadlineMs ?? Infinity, performance.now() + (local.program.continued ? 1_350 : 120));
        const choice = local.program.continued
          ? chooseRespondentProgram(local.program, rows, observation.available_action_refs, remaining, deadline,
            local.retained, local.respondents, local.scheduled)
          : chooseObservedProgram(local.program, rows, observation.available_action_refs, remaining, deadline, local.retained);
        return choice ? programProposal(observation, rows, local.program, choice) : null;
      }
      const scene = measureCollection(rows);
      if (!scene) return null;
      const member = scene.marked_members[0] ?? null, contribution = scene.marked_controls[0] ?? null;
      const edits = contribution ? member ?? contribution : null;
      const nonPoint = inputs.filter(command => /^ACTION[1-5]$/.test(command.action_ref));
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...(local.edit === null ? [] : [local.edit])];
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        pairedMarks: { value: !!member && !!contribution, evidence },
        markedControl: { value: !member && !!contribution, evidence },
        editedCollection: { value: !!local.edit && !member && !contribution && nonPoint.length === 1, evidence },
      }, planners: { remove_marked_member: () => 'edit', insert_marked_contribution: () => 'edit', run_edited_collection: () => 'run' } });
      if (!selected) return null;
      const strategy = selected.id, label = markedCollectionStrategies[strategy], parent = 'G_official_completion';
      const edited = selected.plan === 'edit' ? edits : null;
      const [left, top, right, bottom] = edited?.bbox ?? [0, 0, 0, 0];
      const point: NativePoint = [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];
      const command: NativeCommand = edited ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } } : nonPoint[0]!;
      const expected = strategy === 'remove_marked_member'
        ? collectionValues(scene.members.filter(part => part !== member).map(part => part.color))
        : edited ? collectionValues([...scene.members.map(part => part.color), edited.color]) : null;
      const why = strategy === 'remove_marked_member'
        ? `A layer in the collection is marked, and a separate marked control offers a possible addition. Test the layer first. If the mark identifies what can be removed, the collection should lose one of its ${layerCount(scene.members.length)}.`
        : strategy === 'insert_marked_contribution'
          ? `The separate control is still marked and the collection has no marked layer. Use this control to test whether it adds a layer to the ${layerCount(scene.members.length)} already there.`
          : 'The last edit produced the predicted collection and the marks cleared. Run the edited collection with the one available non-click command to see what effect the layers have together.';
      const editFocus: readonly NativeBoardFocus[] | undefined = edited ? [
        { label: strategy === 'remove_marked_member' ? 'Marked layer tested for removal' : 'Marked control tested for addition', box: edited.bbox },
        ...(strategy === 'remove_marked_member' && contribution ? [{ label: 'Other marked control', box: contribution.bbox }] : []),
      ] : undefined;
      const goal = { kind: 'test_observed_collection_edit', scope: ref.split(':revision:', 1)[0]!, subjects: ['marked_collection'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_verified_edit' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `marked-collection:${need.id}`, actions = [command];
      const pointBinding = edited ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
      return { status: 'proposed', kind: markedCollectionId, actions, strategy, expected, needId: need.id, ...(editFocus ? { editFocus } : {}),
        steps: [{ action: command, expected_after: null, ...(pointBinding ? { point_binding: pointBinding } : {}),
          resolutionExplanation: { why, expected: expected ? `Check that the edited sequence contains ${layerCount(expected.length)} in the predicted colors.`
            : 'Watch whether the edited elements act in sequence and whether the game confirms progress.', evidence,
            choice: collectionEditRationale({ strategy, layers: scene.members.map(part => part.color),
              markedMember: member?.color, markedContribution: contribution?.color,
              markedMembers: scene.marked_members.length, markedControls: scene.marked_controls.length,
              command: command.action_ref, runControls: nonPoint.length, confirmedEdit: local.edit ?? undefined }, evidence) } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Find what changing the marked collection does', mode: 'exploration',
          situation: label, agenda: entries, evidence, members: scene.members.map(part => part.bbox), addressedRegion: edited?.bbox ?? null },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'marked_collection_bound' : 'marked_collection_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.followUp && state.program) {
        const choice = proposal.followUp;
        const matched = before.level_epoch === after.level_epoch && verifyObservedProgram(choice, state.program, second);
        return { matched, seal_prefix: true, reason: !matched ? 'program_projection_contradicted' : choice.respondentProbe
          ? 'bearer_returned_to_the_editing_site' : 'program_projection_confirmed',
          observed: matched ? programEffect(choice, true, second, state.program, first) : 'The return differs from the projected edit or stack arrangement. SIC stopped this sequence to reassess.' };
      }
      const matched = proposal.expected ? matchesCollectionEdit(second, proposal.expected) : null;
      return { matched, seal_prefix: true, reason: matched === null ? 'observe_edited_collection_effect'
        : matched ? 'collection_edit_confirmed' : 'collection_edit_contradicted',
        ...(proposal.expected ? { observed: matched ? `The edited sequence has ${layerCount(proposal.expected.length)} in the predicted colors.`
          : 'The edited sequence differs from the expected elements. SIC stopped using this edit.' } : {}) };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      const local = state.epoch === before.level_epoch ? state : empty(before.level_epoch);
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        if (proposal.strategy === 'run_edited_collection') {
          for (const sample of local.samples ?? []) {
            const program = learnObservedProgram(sample, before, after, command, first, frames);
            if (program) {
              state = { ...empty(after.level_epoch), program };
              const proof = programReturns(first, frames, program);
              return { events: [], ...(proof ? { resolutionCompletion: proof,
                reviewEvidence: 'In the last measured phase, a neighbouring single-layer stack disappeared and the controlled stack stayed in place. The effect on taller stacks is still a hypothesis.' } : {}) };
            }
          }
        } else if (after.levels_completed > before.levels_completed && local.program && proposal.strategy === 'run_verified_program') {
          const program = { ...local.program, epoch: after.level_epoch, continued: true,
            evidence: [...local.program.evidence, before.observation_ref, after.observation_ref] };
          state = { ...empty(after.level_epoch), program };
          const choice = proposal.followUp;
          if (choice?.contactTrial) {
            const returned = contactReturn(first, frames, local.program, choice);
            if (returned) return { events: [], resolutionCompletion: returned.proof, reviewEvidence: returned.observed };
          } else if (choice) {
            const proof = programReturns(first, frames, local.program, choice);
            if (proof) return { events: [], resolutionCompletion: proof,
              reviewEvidence: programEffect(choice, true, proof.frameIndex == null ? undefined : frames[proof.frameIndex], local.program, first) };
          }
        }
        return { events: [] };
      }
      if (proposal.followUp && local.program) {
        const choice = proposal.followUp, matched = verifyObservedProgram(choice, local.program, second);
        const retained = matched && (local.program.continued || choice.kind === 'run_verified_program')
          ? { word: choice.word, display: choice.display, ...(choice.roundBase ? { roundBase: choice.roundBase } : {}) } : undefined;
        const respondents = matched && choice.respondentProbe
          ? learnRespondentContext(choice, local.program, first, second, frames, after.observation_ref) : null;
        state = { ...local, count: local.count + 1, stopped: !matched || !!choice.respondentProbe && !respondents,
          ...(retained ? { retained } : {}), ...(choice.scheduled ? { scheduled: choice.scheduled } : {}),
          ...(respondents ? { respondents, program: { ...local.program, evidence: [...local.program.evidence, ...respondents.evidence] } } : {}) };
        if (choice.roundBase && !choice.scheduled?.length) delete state.scheduled;
        if (matched && choice.region) {
          const focus = [{ label: 'Edited instruction display', box: choice.display.member_box },
            { label: 'Clicked control', box: choice.region },
            ...(choice.actor ? [{ label: 'Controlled stack on the editing square', box: choice.actor }] : [])];
          const proof = observedTrackedRegions(frames, second, focus);
          return { events: [], ...(proof ? { resolutionAnimation: proof } : {}) };
        }
        if (respondents && choice.respondentProbe && choice.actor) {
          const { origin, next } = choice.respondentProbe;
          const dx = next[0]! - origin[0]!, dy = next[1]! - origin[1]!;
          const [left, top, right, bottom] = choice.actor;
          const bounds = encloseReturnRegions(choice.actor, [[left + dx, top + dy, right + dx, bottom + dy], ...choice.affected]);
          const witness = observedCompletionFrame(frames, bounds, frame => programFullMatch(frame, local.program!.model, next, choice.word)
            && !programFullMatch(frame, local.program!.model, origin, choice.word));
          return { events: [], reviewEvidence: 'The animation also matched the other stacks and showed the order in which they responded. SIC uses that order to project later runs.',
            ...(witness?.frameIndex != null ? { resolutionAnimation: { frameIndex: witness.frameIndex, bounds } } : {}) };
        }
        if (matched && choice.respondents?.length) {
          const proof = programReturns(first, frames ?? [], local.program, choice);
          if (proof) return { events: [], resolutionAnimation: proof };
        }
        return { events: [] };
      }
      const confirmed = proposal.expected !== null && matchesCollectionEdit(second, proposal.expected);
      const samples = confirmed && (local.samples?.length ?? 0) < 2 ? [
        ...(local.samples ?? []), { before: first, after: second, epoch: before.level_epoch,
          evidence: [before.observation_ref, after.observation_ref] },
      ] : local.samples;
      state = { ...local, edit: confirmed ? after.observation_ref : null, stopped: !confirmed, count: local.count + 1,
        ...(samples ? { samples } : {}) };
      if (!confirmed || !proposal.editFocus || !proposal.expected) return { events: [] };
      const beforeEdit = measureCollection(first), afterEdit = measureCollection(second);
      const members = [...(beforeEdit?.members ?? []), ...(afterEdit?.members ?? [])].map(part => part.bbox);
      if (!members.length) return { events: [] };
      const collection = encloseReturnRegions(members[0]!, members.slice(1));
      const focus = [...proposal.editFocus, { label: 'Collection before and after the edit', box: collection }];
      const bounds = encloseReturnRegions(collection, proposal.editFocus.map(({ box }) => box));
      const expected = proposal.expected;
      const comparison = observedCompletionFrame(frames, bounds, frame => matchesCollectionEdit(frame, expected));
      return { events: [], ...(comparison ? {
        reviewEvidence: `The edited sequence has ${layerCount(expected.length)} in the predicted colors.`,
        resolutionAnimation: { ...comparison, comparison: 'tracked_sites' as const, focus },
      } : {}) };
    },
    state: () => ({ ...state }),
    restore(value: NativeRecord) { state = structuredClone(value as State); },
  };
}
