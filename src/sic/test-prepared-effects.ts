import { selectorChoice } from './selector-evidence.ts';
import { returnedOutline } from './preview-outline.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action as reasonAction, count as reasonCount, noun as reasonNoun, sentences as reasonSentences } from './reasoning-english.ts';
import { preparedChoiceRationale } from './choice-prepared-rationale.ts';
import { addressedCommandLabel, observedCommandLabel } from './public-command-label.ts';
import {preparedSpatialSeries,spatialStance,type SpatialStep} from './prepared-spatial-series.ts';
import {preparedWalk,preparedStance,preparedExperimentAt} from './prepared-walking-series.ts';
import {describeInterruptedWalk,reviewInterruptedWalk,walkingPremise,walkingReturn,walkingRevision,type BoundWalkingStep} from './verified-walking-series.ts';
import { observedTrackedRegions } from './completion-evidence.ts';
import {canCompareAnotherPreparation,nextLocalLevel,revisitedChoice,stalledLocal} from './prospective-local-use.ts';
import { sicObservedTransportDeadlock } from '../logos-engine/v6-native-types.ts';
import {rememberRelayControl} from './relay-control.ts';
import { contactCellBox, proposeRelayContact, observeStrandedTransport, newContactMemory, proposeFrontierContact, recordFrontierContact, inheritFrontierContacts, observeRegionArrival, observeContactDisplacement } from './contact-frontier.ts';
import { continuePreparedControlGroup, coveragePlanGroup, evidencedPlanGroup, recurrentExperimentGroup, transferredPreviewGroup, hasExperimentOpportunity, isUnwitnessedDirectionalPreparation, mayPursueWitnessedEffect, requiresPreviewRevalidation, witnessedObjective } from './experiment-arbitration.ts';
import {previousPreviewContrast,acceptPreviewCarry,carryPreviewBindings,compareUnobservedPreview,newPreviewLearning,observePreviewBindings,observeWinningPreviewArrival,observeWinningPreviewReaction,showRefutedPreview,visualLayout} from './witnessed-preview-transfer.ts';
import {repeatedFrameCommand} from './inverse-frame-experiment.ts';
import {offerCursorTrial,newCursorMemory,measuredReturnSelection} from './marked-cursor-selection.ts';
import {observeLandmarks,observeLandmarkAccess,proposeLandmark,refreshedSelection} from './paired-landmark-placement.ts';
import {informationPriority, type InformationPreference} from './information-preference.ts';
import {detectTransportSelection,observeTransport} from './transport-observations.ts';
import {registerCoverage,registerCoverageFromControl,observeCoverage} from './controlled-coverage.ts';
import {registerCrossing,observeCrossing,proposeCrossing} from './sustained-crossing.ts';
import {retainMotion,recoverRegisteredMotions} from './motion-before-selection.ts';
import {proposeCoverage} from './plan-controlled-coverage.ts';
import {chooseTransport} from './compose-transport.ts';
import {challengePlacement,recordPlacementVisit} from './recurrent-placement.ts';
import {observedSituatedOperations,retainSituatedOperations} from './situated-preparation.ts';
import { newDelayedMemory } from './distinguishing-suffix.ts';
import {observeCueCondition} from './seek-missing-preview.ts';
import {observeRelativeMotion} from './relative-motion-learning.ts';
import {chooseRelativePlan,relativeReceipt} from './relative-motion-plan.ts';
import type { ConfigurationMemory } from './configuration-trials.ts';
import { explainConfigurationTrial, reviewConfigurationTrial } from './configuration-trial-explanation.ts';
import { explainPreparedControl, reviewPreparedControl, showMechanismComparison, showPreparedControlReturn } from './prepared-control-explanation.ts';
import { mobilityPartColor, showMobilityReturn } from './test-mechanism-mobility.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type {
  NativeFamily,
  NativeObservation,
  NativeCommand,
  NativeRows,
  NativeProposal,
} from '../logos-engine/v6-native-types.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import {
  initialMemory,
  continuePreparedControl,
  experimentCommand,
  selectExperiment,
  recordExperiment,
  type Experiment,
  type Memory,
  type Outcome,
} from './preparation-experiments.ts';
import { sicNeedId } from './need-identity.ts';
import { exhaustedGroup } from './test-observed-compositions.ts';
import { copyNativeValue, retainNativeJson } from '../logos-engine/v6-native-owned.ts';
import { isHydratedNativeJson } from '../logos-engine/v6-native-state-graph.ts';
export const preparedEffectsId = 'sic_test_prepared_effects';
import { freshCapabilities } from './derive-capabilities.ts';
import { newSpatialMemory } from './spatial-access.ts';
import {newFrontierMemory} from './experimental-frontier.ts';
import { newProjectionMemory } from './projected-affordances.ts';
import { observeSharedTrialCompletion, observeSharedTrialReturn } from './observed-shared-relations.ts';
import type { RouteCompletionReview } from './observed-route-intervention.ts';
type Offer = NativeProposal & { experiment: Experiment; walkingSeries?:BoundWalkingStep[]; spatialSeries?:SpatialStep[] };
function contactGoalExplanation(experiment: Experiment, index: number) {
  const trial = experiment.contactProject;
  if (!trial || trial.project.purpose !== 'reach_goal') return undefined;
  const step = trial.project.steps[index];
  if (!step) return undefined;
  const relay = trial.relay?.plan.steps[index];
  if (relay?.select || (relay && relay.peerFrom !== relay.peerTo) || step.passenger || step.boundary || step.op === trial.transform) return undefined;
  const position = (cell: number) => `row ${Math.floor(cell / trial.width) + 1}, column ${cell % trial.width + 1}`;
  if (step.role && step.placed !== undefined) return {
    purpose: 'Push the movable piece to keep access to the marked destination',
    why: `The route projects a push from ${position(step.from)}. Moving the object to ${position(step.placed)} makes the current object position available to the controlled piece.`,
    expected: `Check the controlled piece at ${position(step.to)} and the moved object at ${position(step.placed)}.`,
  };
  if (step.role) return undefined;
  const nextPush = trial.project.steps.findIndex((candidate, i) => i > index && candidate.role && !candidate.passenger && !candidate.boundary);
  const firstPush = trial.project.steps[nextPush];
  const mark = position(trial.project.site);
  const scoring = trial.relay ? undefined : trial.scoringObservationRef;
  const precedent = scoring ? 'An earlier level advanced after a move aimed at a matching mark. ' : '';
  if (!firstPush) return {
    purpose: 'Follow the planned route to the visible mark',
    why: precedent + (step.to === trial.project.site ? `This is the projected move onto the mark at ${mark}.`
      : `The route goes through ${position(step.to)} to reach the mark at ${mark}.`),
    expected: step.to === trial.project.site ? `Check the controlled piece at ${mark} and whether the level advances.`
      : `Check the controlled piece at ${position(step.to)} before continuing.`,
    ...(scoring ? { primaryEvidence: scoring } : {}),
    ...(step.to === trial.project.site ? {
      boardFocus: [{ label: 'Controlled piece', box: contactCellBox(trial, step.from) },
        { label: 'Marked destination', box: contactCellBox(trial, step.to) }],
    } : {}),
  };
  const returning = trial.project.site === step.from;
  return {
    purpose: returning ? 'Approach the movable piece before returning to the witnessed contact' : 'Approach the stance needed to push the movable piece',
    why: precedent
      + (returning ? `The route leaves the contact temporarily to reach the pushing position at ${position(firstPush.from)}.`
        : `The next push needs the controlled piece at ${position(firstPush.from)}, on the opposite side of the object from its projected displacement.`),
    expected: `Check that the controlled piece reaches ${position(step.to)} and the object stays in place for this step.`,
    ...(scoring ? { primaryEvidence: scoring } : {}),
  };
}
const pointLabel = (point: readonly number[]) => '(' + point.join(', ') + ')';
const previewPosition = ([x, y]: readonly [number, number]) => `column ${x / 2 + 1}, row ${y / 2 + 1}`;

function pixelShift([x, y]: readonly [number, number], [u, v]: readonly [number, number]) {
  const dx = (u - x) / 2, dy = (v - y) / 2;
  if ((dx === 0) === (dy === 0)) return '';
  const pixels = Math.abs(dx || dy);
  const direction = dx ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up';
  return `${pixels} ${pixels === 1 ? 'pixel' : 'pixels'} ${direction}`;
}

function mechanismExplanation(trial: NonNullable<Experiment['mechanism']>, offset = 0) {
  const { plan } = trial, index = trial.index + offset, step = plan.steps[index];
  if (!step) return undefined;
  const actor = previewPosition(step.to);
  const landing = plan.pitch ? `the cell centered at ${actor}` : actor;
  if (step.stage === 'move') {
    const remaining = plan.steps.slice(index);
    const nextTest = remaining.findIndex(next => next.stage !== 'move');
    const later = remaining[nextTest];
    if (!later) return undefined;
    const destination = previewPosition(later.p);
    const walk = remaining.slice(0, nextTest);
    const pixels = [step.p, ...walk.map(leg => leg.to)].map(([x, y]) => [Math.floor(x / 2), Math.floor(y / 2)] as const);
    const access = plan.arrival ? ` The planned placement prepares an access test at ${previewPosition(plan.arrival)}.` : '';
    const setup = `This is the first of ${walk.length} ${walk.length === 1 ? 'remaining approach move' : 'remaining approach moves'} before the test.`;
    return {
      why: later.stage === 'write' ? `Approach ${destination} to test moving the part at ${previewPosition(later.c)} to ${previewPosition(later.placed)}. ${setup}${access}`
        : `Reach ${destination} to test the next command in this prepared arrangement. ${setup}`,
      expected: `Check whether the controlled piece reaches ${landing} and the part stays ${plan.pitch ? 'in its current cell' : `at ${previewPosition(step.c)}`}.`,
      ...(pixels.length <= 256 ? { projectedPaths: { destination: `Position for the test at ${destination}`, paths: [pixels] } } : {}),
    };
  }
  if (step.stage === 'write') {
    const shift = pixelShift(step.c, step.placed), to = previewPosition(step.placed);
    const access = plan.arrival ? ` The new placement prepares a test of arrival at ${previewPosition(plan.arrival)}.`
      : ' This tests how the part moves before SIC tries access again.';
    const reason = index === plan.steps.findIndex(next => next.stage === 'write') ? trial.cause.tag === 'projected_access_limit'
      ? 'The projected route stops short. ' : 'The earlier route stalled. ' : '';
    return { why: `${reason}This contact tests moving the part ${shift ? shift + ' ' : ''}to ${to}.${access}`,
      expected: `Check the part ${plan.pitch ? `in the cell centered at ${to}` : `at ${to}`} and whether the controlled piece reaches ${landing}.` };
  }
  return { why: step.stage === 'read' ? `The part is placed at ${previewPosition(step.c)}. This command tests whether that arrangement lets the controlled piece reach ${actor}.`
    : `From ${previewPosition(step.p)}, this command tests whether the reached position can be used to get to ${actor}.`,
    expected: `Check whether the controlled piece reaches ${landing}.` };
}

function mechanismRevision(last: Memory['lastMechanismRefutation'], trial: Experiment['mechanism'], currentRef: string) {
  if (!last || last.observationRef !== currentRef || !trial || trial.plan.p !== last.actor || trial.plan.c !== last.part) return undefined;
  return { observationRef: last.observationRef,
    explanation: `${last.observed} SIC plans a new approach from this returned arrangement to test whether repositioning the part opens access.` };
}

function passagePreparation(trial: NonNullable<Experiment['contactProject']>, index = 0) {
  const step = trial.project.steps[index];
  if (!step) return undefined;
  const position = (cell: number) => `row ${Math.floor(cell / trial.width) + 1}, column ${cell % trial.width + 1}`;
  const arrival = position(step.to);
  const relay = trial.relay?.plan.steps[index];
  if (relay?.select) return {
    why: `The plan switches control to the piece at ${arrival} so it can continue the route toward ${position(trial.project.site)}.`,
    expected: `Look for the selection to move to ${arrival} while both pieces stay in place.`,
  };
  if (relay && relay.peerFrom !== relay.peerTo) return {
    why: `This interaction is planned to transfer the other piece from ${position(relay.peerFrom)} to ${position(relay.peerTo)} as part of the route to ${position(trial.project.site)}.`,
    expected: `Check the other piece at ${position(relay.peerTo)} and the controlled piece at ${arrival}.`,
  };
  if (step.boundary && step.placed !== undefined) return {
    why: `A contact from ${position(step.from)} is planned to move the part toward the boundary at ${position(step.placed)}. A later move tests whether the new surface supports the piece.`,
    expected: `Check what changes at ${position(step.placed)} and whether the controlled piece reaches ${arrival}.`,
  };
  if (trial.acquired && index === 0) return {
    why: `The earlier contact changed the part. Test entry at ${arrival} to see whether the changed surface supports the controlled piece.`,
    expected: `Check whether the controlled piece occupies ${arrival} after the command.`,
  };
  if (step.passenger && step.placed !== undefined) return {
    why: `From ${position(step.from)}, the plan tests whether the prepared interaction carries the tracked part from ${position(step.passenger.source)} to ${position(step.placed)}.`,
    expected: `Check the controlled piece at ${arrival} and verify whether the tracked part arrives at ${position(step.placed)}.`,
  };
  if (step.role && step.placed !== undefined) return {
    why: `Contact from ${position(step.from)} tests whether the part at ${arrival} can move to ${position(step.placed)}.`,
    expected: `Check for the part at ${position(step.placed)} and the controlled piece at the part’s former position at ${arrival}.`,
  };
  if (step.op === trial.transform) {
    const landing = trial.project.landing;
    const setup = landing?.launch === step.from && landing.arrival === step.to ? landing : undefined;
    const origin = position(step.from);
    return {
      why: setup ? `The part at ${position(setup.pivot)} and the controlled piece at ${origin} line up for the projected transfer to ${arrival}.`
        : `The current arrangement gives a projected transfer from ${origin} to ${arrival}. Test that landing before continuing the route.`,
      expected: `Check whether the controlled piece reaches ${arrival} when the transfer is triggered.`,
      citeDecisionBoard: true,
      ...(setup ? { evidence: [setup.witness] } : {}),
      boardFocus: [{ label: 'Starting square for the transfer', box: contactCellBox(trial, step.from) },
        ...(setup ? [{ label: 'Part used for the alignment', box: contactCellBox(trial, setup.pivot) }] : []),
        { label: 'Projected landing', box: contactCellBox(trial, step.to) }],
      retainDecisionBoard: true,
    };
  }
  const contact = trial.project.steps.slice(index + 1).find(next => next.role || next.op === trial.transform);
  const destination = position(trial.project.site);
  const follow = contact?.role ? `test contact with the part at ${position(contact.to)}`
    : contact ? `trigger the projected transfer to ${position(contact.to)}` : null;
  return {
    why: contact ? (step.to === contact.from ? `Reach ${arrival} to ${follow}.`
      : `This move goes through ${arrival} toward ${position(contact.from)}, where SIC can ${follow}.`)
      : `This is the projected move to ${arrival} on the route toward ${destination}.`,
    expected: `Check that the controlled piece reaches ${arrival} while the other parts stay in place.`,
  };
}

function contactReturn(trial: Experiment['contactProject'], result?: string) {
  if (!trial) return undefined;
  const { step } = trial;
  const position = (cell: number) => `row ${Math.floor(cell / trial.width) + 1}, column ${cell % trial.width + 1}`;
  const landing = position(step.to);
  if (trial.relay) {
    const relay = trial.relay.plan.steps[0]!;
    const actor = `The controlled piece ${step.from === step.to ? 'stayed' : 'was observed'} at ${landing}.`;
    if (result === 'relay_deposit_observed' && step.placed !== undefined && step.passenger) {
      return `${actor} The tracked piece disappeared from ${position(step.passenger.source)} and the site at ${position(step.placed)} changed. The same shape could not be matched at that site.`;
    }
    if (result === 'relay_control_exchanged') return `The new controlled piece was identified at ${landing}, with the other piece at ${position(relay.peerTo)}.`;
    if (result === 'parked_subject_transferred') return `${actor} The other piece was matched at ${position(relay.peerTo)} after being at ${position(relay.peerFrom)}.`;
    if (result === 'relay_placement_observed') return step.placed !== undefined
      ? `${actor} The projected part was matched at ${position(step.placed)}.` : actor;
    if (result === 'relay_prediction_refuted') return `The combined placement check failed. The projected position of the controlled piece was ${landing}.${step.placed !== undefined
      ? ` The projected arrival of the part at ${position(step.placed)} remains unverified.` : ''}`;
    return undefined;
  }
  if (result === 'unresolved_subject' && step.passenger && step.placed !== undefined) return `The position of the controlled piece and the projected arrival of the other piece at ${position(step.placed)} remain unverified in this return.`;
  if (result === 'movement_refuted') return `The return leaves the planned arrival of the controlled piece at ${landing} unconfirmed.`;
  if (result === 'new_support_entered') return `The controlled piece reached the prepared tile at ${landing} after the earlier displacement.`;
  if (result === 'approach_verified' || result === 'arrived_to_investigate') return `The controlled piece reached the predicted position at ${landing}.`;
  if (step.placed === undefined) return undefined;
  const target = position(step.placed);
  if (result === 'object_displaced') return `The controlled piece reached ${landing}. The moved part was matched at ${target}.`;
  if (result === 'observed_conversion_continue_conditional_plan' || result === 'object_changed_at_frontier_test_entry') {
    return `The controlled piece reached ${landing} and one fewer part was matched after contact at the boundary. The plan still calls for testing support at ${target}.`;
  }
  if (result === 'contact_effect_refuted') return `The controlled piece reached ${landing}. The predicted change to the part at ${target} remains unconfirmed.`;
  if (result === 'passenger_transfer_refuted' && step.passenger) return `The controlled piece ${step.from === step.to ? 'stayed' : 'was observed'} at ${landing}. The return leaves the other piece’s transfer from ${position(step.passenger.source)} to ${target} unverified.`;
  if (result === 'passenger_transfer_observed' && step.passenger) return `The tracked part left ${position(step.passenger.source)} and reached ${target} while the controlled piece stayed at ${landing}.`;
  return undefined;
}

function preparedExplanation(experiment: Experiment, configurations: ConfigurationMemory | undefined, observation: NativeObservation) {
  const { palette } = observation;
  const tested = observedCommandLabel(experiment.b), preparation = observedCommandLabel(experiment.a);
  if (tested && preparation) {
    switch (experiment.phase) {
      case 'control': return {
        purpose: 'Measure what ' + tested + ' does from the starting arrangement',
        why: 'SIC needs to see the effect of ' + tested + ' on its own before testing whether ' + preparation + ' changes that effect.',
        expected: 'Watch which pieces or marks change when ' + tested + ' is used on its own.',
        mode: 'measurement',
      };
      case 'prepare': return {
        purpose: 'Use ' + preparation + ' to set up a comparison for ' + tested,
        why: 'SIC has a return for ' + tested + ' on its own. It now needs a comparable board with the preparation in place.',
        expected: 'Check that ' + preparation + ' produces a stable change before trying ' + tested + ' again.',
        mode: 'measurement',
      };
      case 'probe': return {
        purpose: 'Test ' + tested + ' after preparing the board with ' + preparation,
        why: 'SIC can compare the same command on the starting board and after ' + preparation + '. A difference would give evidence that the preparation matters.',
        expected: 'Watch whether the same pieces or marks respond differently from the earlier trial with ' + tested + ' alone.',
        mode: 'measurement',
      };
      case 'confirmControl': return {
        purpose: 'Repeat ' + tested + ' from the starting arrangement',
        why: 'The earlier comparison depends on reproducing the result of ' + tested + ' on its own.',
        expected: 'Check that the same effect appears again before comparing it with a prepared attempt.',
      };
      case 'confirmA': case 'reuseA': return {
        purpose: 'Repeat the preparation with ' + preparation,
        why: 'The next command depends on the board being in the same prepared arrangement as the earlier trial.',
        expected: 'Check that the earlier preparation effect appears again.',
      };
      case 'confirmB': case 'reuseB': return {
        purpose: 'Check the witnessed effect of ' + tested + ' after ' + preparation,
        why: 'The preparation has been applied. The earlier trial gives SIC an effect to check in this arrangement.',
        expected: 'Look for the change observed on the earlier prepared attempt.',
      };
    }
  }
  const preparedControl = explainPreparedControl(experiment, observation);
  if (preparedControl) return preparedControl;
  const local = experiment.localCapacity;
  if (local) {
    const first = observedCommandLabel(local.a) ?? 'the preparation command';
    const second = observedCommandLabel(local.b) ?? 'the comparison command';
    switch (local.stage) {
      case 'control': return { why: `SIC first needs a return for ${second} without the local change produced by ${first}. This gives the later test a baseline.`,
        expected: 'Compare the addressed region before and after this command while the preparation is absent.', mode: 'measurement' };
      case 'prepare': return { why: `The comparison command has a baseline. Applying ${first} can reproduce the earlier preparation at the current site.`,
        expected: 'Check that the prepared region takes on the measured state before using the comparison command.' };
      case 'test': return { why: `The local preparation is in place. Repeating ${second} now tests whether it changes the response at the other site.`,
        expected: 'Look for the change at the second site and compare it with the return measured without preparation.', mode: 'measurement' };
      case 'use': return { why: 'The first two local changes occurred in the measured order. A third command can test whether the same preparation supports the next effect here.',
        expected: 'Check whether the third site shows the response seen in the earlier use of this preparation.' };
    }
  }
  const cursor = experiment.cursorTrial;
  if (cursor?.stage === 'select') return {
    why: 'A distinctive mark singles out one of two similar pieces. Clicking the other piece can show whether the mark follows selection.',
    expected: 'Look for the mark to leave the first piece and appear on the other one.',
  };
  if (cursor?.stage === 'verify') return {
    why: 'The click gave SIC a candidate for the newly selected piece. A direction provides an independent check of which piece responds.',
    expected: 'The clicked piece should move while the previous piece stays where it was.',
  };
  if (cursor?.stage === 'advance' || cursor?.stage === 'reroute') return {
    why: cursor.stage === 'advance' ? 'A previous move established control of this piece. It can be moved again while preserving the other placement.'
      : 'The previous direction stalled. A different movement can test whether there is another way to keep the earlier placement.',
    expected: 'Look for movement of the selected piece while the other piece keeps its position.',
  };
  if (experiment.contactProject) return passagePreparation(experiment.contactProject) ?? {
    why: 'A visible mark or change in the route gives SIC a specific contact to test for access.',
    expected: 'Check what changes at the contact and whether it lets the piece reach a new position.',
  };
  if (experiment.cooperative) return {
    why: 'One of the pieces can be repositioned before the next attempt to reach the marked sites.',
    expected: 'Check whether repositioning the piece makes the previously inaccessible site reachable.',
  };
  if (experiment.landmark) return {
    why: 'The plan can try to reach a second mark while keeping the first occupied.',
    expected: 'Check whether the second piece arrives while the earlier placement stays in place.',
  };
  if (experiment.terminalContact) {
    const { witness, distance, contactBoxes } = experiment.terminalContact;
    const why = 'basis' in witness
      ? witness.basis === 'positioned_preparation'
        ? 'SIC has measured an effect after using this input from a matching position. The current test checks whether it recurs.'
        : `The measured movements give a ${distance}-move route to a distinctive mark. Its effect is still unknown.`
      : 'This mark matches the color and shape of the one SIC aimed for when an earlier level advanced. SIC is testing whether reaching it advances this level.';
    return { why, expected: 'Check the new position and whether the level advances.',
      ...(!('basis' in witness) || witness.basis === 'positioned_preparation' ? { primaryEvidence: witness.after } : {}),
      ...(contactBoxes ? { boardFocus: [{ label: 'Controlled piece', box: contactBoxes.piece },
        { label: 'Destination marker', box: contactBoxes.marker }] } : {}) };
  }
  if (experiment.mechanism) return mechanismExplanation(experiment.mechanism);
  const mobility = experiment.mobilityProbe;
  if (mobility) {
    const previous = mobility.cause.tag === 'stagnation_repeated_cycle'
      ? 'The previous sequence brought the piece back to the same local arrangement.'
      : 'The previous moves kept the piece in the same region.';
    const best = mobility.sites[0];
    const location = best && previewPosition(best.at);
    const peers = mobility.sites.length - 1;
    const input = observedCommandLabel(mobility.op) ?? 'This control';
    const color = best && mobilityPartColor(best, observation);
    const part = color ? `the ${color} part` : 'the part';
    const tie = (mobility.selection?.tied ?? 0) > 1 ? ' It is first in the input order among the equally ranked options.' : '';
    const reason = mobility.selection?.repeatedInput
      ? `${input} moved a matching part before. Try it from this arrangement to see whether it moves ${part} at ${location}.`
      : best && best.priorMove !== null
        ? `A part with the same visible shape moved before. Test whether ${input} moves ${part} at ${location} from this arrangement.`
        : best?.contact
          ? `The part at ${location} is one measured step away. Test ${input} from here to see whether it affects ${part}.`
          : `${input} remains untested from this arrangement.${mobility.selection?.withoutMeasuredDirection
            ? ' It has no measured walking direction, so SIC checks whether it affects the nearby parts.'
            : ' SIC checks whether it changes the positions of the nearby parts.'}`;
    const expected = !location ? 'Compare the tracked parts with their starting positions.'
      : !peers ? `Check whether the part at ${location} remains there after the command.`
        : `Compare the part at ${location} and ${peers} other tracked ${peers === 1 ? 'part' : 'parts'} with their starting positions.`;
    return { why: `${previous} ${reason}${tie}`, expected, mode: 'measurement' };
  }
  const unread = experiment.unreadIndicator;
  if (unread) {
    const { cue, stationary, moved } = unread;
    const site = pointLabel(cue.site);
    const precedent = stationary > 0
      ? `Earlier uses of this input left the piece in place ${stationary} ${stationary === 1 ? 'time' : 'times'} and moved it ${moved} ${moved === 1 ? 'time' : 'times'}.`
      : 'SIC has yet to measure this input with the indicator in this arrangement.';
    return {
      purpose: `Test whether the similar-looking indicator marks an arrival at ${site}`,
      why: `The piece has moved before without an indicator. The indicator is now visible at ${site}. ${precedent}`,
      expected: `Check whether the piece at ${pointLabel(cue.origin)} arrives at the indicator or responds somewhere else.`,
      mode: 'measurement',
    };
  }
  const territorial = experiment.territorial;
  const territoryStep = territorial?.plan.program[territorial.cursor];
  if (territorial && territoryStep) {
    const { plan, goal } = territorial;
    const target = pointLabel(plan.landing);
    const boundary = `SIC is looking for access beyond the measured walking boundary near ${pointLabel(goal.rim)}.`;
    const position = territoryStep.to ? `Check whether the piece reaches ${pointLabel(territoryStep.to)}.` : 'Measure where the piece stops.';
    switch (territoryStep.stage) {
      case 'approach': return { why: `${boundary} This step brings the piece closer to the position needed for the test.`, expected: position };
      case 'challenge': return { why: `${boundary} This move tests whether normal movement can continue from here.`, expected: position, mode: 'measurement' };
      case 'displace': return { why: `${boundary} Moving a part is one way to test whether the current layout is limiting access.`,
        expected: territoryStep.expectedMarker ? `Look for the part to move to ${pointLabel(territoryStep.expectedMarker)}.` : 'Look for a change in the part’s position.', mode: 'measurement' };
      case 'interact': return { why: `${boundary} The piece is in position to test whether this interaction changes access.`,
        expected: 'Check whether the piece reaches the contact, the nearby part moves, or the new region becomes reachable.', mode: 'measurement' };
      case 'land': return { why: `${boundary} The route projects an arrival near ${target}. This input tests that crossing.`,
        expected: 'Check whether the piece enters the region beyond the old boundary.', mode: 'measurement' };
      case 'explore': return { why: 'Having reached the region, SIC can use an observed move to check where it can go inside it.', expected: position };
      case 'capacity_input': return { why: `${boundary} SIC is setting up another command sequence to test a change at the boundary.`,
        expected: 'Check that the level stays in play while SIC completes the sequence.' };
      case 'capacity_read': return { why: 'The sequence has reached the input that can reveal whether the setup affects access.',
        expected: plan.ideal ? `Look for the part at the boundary to reach ${pointLabel(plan.ideal)} or for the piece to cross into the region.` : 'Look for the piece to cross into the region.', mode: 'measurement' };
      case 'capacity_return': return { why: 'To compare two command sequences, SIC needs the same starting arrangement.',
        expected: 'Check that the board returns to the saved arrangement.' };
    }
  }
  const transfer = experiment.transfer;
  const transferStep = transfer?.plan.steps[transfer.index];
  if (transfer && transferStep) {
    const { plan } = transfer;
    const sites = `the two matching sites at ${pointLabel(plan.entry)} and ${pointLabel(plan.exit)}`;
    const arrival = `Check that the piece reaches ${pointLabel(transferStep.to)}.`;
    switch (transferStep.stage) {
      case 'prepare': return { why: `SIC needs to put ${sites} in the planned arrangement before testing a transfer.`,
        expected: `${arrival} Check that the two sites have the projected arrangement.` };
      case 'approach': return { why: `This move brings the piece to the entry for a transfer test between ${sites}.`, expected: arrival };
      case 'cross': return { why: `The positions of ${sites} give SIC a predicted arrival to test.`, expected: arrival, mode: 'measurement' };
      case 'use': return { why: 'The transfer reached the predicted position. A further move tests whether the transferred piece can use the new position.',
        expected: arrival };
    }
  }
  if (experiment.witnessedPreview && tested) {
    const preview = experiment.witnessedPreview;
    const site = previewPosition(preview.indicated);
    const context = preview.basis === 'observed_in_previous_level' ? 'in an earlier level' : 'earlier in this level';
    const action = addressedCommandLabel(preview.command) ?? tested;
    return {
      purpose: `Test whether ${action} reaches the indicated site`,
      why: `The same kind of marker predicted an arrival ${context}. This marker points to ${site}. ${action} produced the earlier arrival and can test whether the marker still works here.`,
      expected: `Check whether the piece at ${previewPosition(preview.from)} covers ${site} while the matching pieces stay in place.`,
      evidence: [preview.witness.after],
      primaryEvidence: preview.witness.after,
    };
  }
  if (experiment.configurationTrial) return explainConfigurationTrial(experiment.configurationTrial, configurations, palette) ?? {
    why: 'SIC found a short route to an arrangement it has yet to test. This command uses a control linked to one of the local changes needed for that route.',
    expected: 'Check that the addressed part takes its projected state while the other parts keep theirs.',
    mode: 'measurement',
  };
  if (experiment.frontier && experiment.phase === 'frontierRoute') return {
    why: 'The open experiment is reachable by a command that previously led toward it. SIC checks that earlier step before running the experiment.',
    expected: 'Look for the previously reached board arrangement and the controls it made available.',
  };
  const frontier = experiment.frontier;
  if (frontier) {
    const { question } = frontier;
    const prediction = frontier.after ? question.after : frontier.use ? question.use : question.arrival;
    return {
      why: frontier.after ? 'The first move after arrival matched the projection. This input tests the next predicted effect.'
        : frontier.use ? 'The arrival matched the projection. This input tests whether the piece can use its new position.'
          : 'The board is in an arrangement SIC knows how to reach. This control has yet to be measured in this arrangement.',
      expected: prediction ? `Check whether the piece at ${pointLabel(prediction.from)} reaches ${pointLabel(prediction.to)}.`
        : 'Check which pieces and controls change after the input.',
      mode: 'measurement',
    };
  }
  return undefined;
}

function measuredPreparationFinding(outcome: Outcome, before: NativeObservation): import('../logos-engine/v6-native-types.ts').NativeRecordResult['resolutionFinding'] {
  const mechanism = outcome.mechanism;
  if (mechanism && !mechanism.won) {
    const { before, actual, premise, matched, stage, trial } = mechanism;
    const step = trial.plan.steps[trial.index]!;
    const motion = (name: string, start: typeof before.actor, end: typeof actual.actor) => end
      ? start && start.every((value, index) => value === end[index]) ? `${name} stayed at ${previewPosition(end)}.`
        : start ? `${name} moved ${pixelShift(start, end) || `from ${previewPosition(start)}`} to ${previewPosition(end)}.`
          : `${name} was seen at ${previewPosition(end)}.`
      : '';
    const actor = motion('The controlled piece', before.actor, actual.actor);
    const comparePart = stage === 'write' || stage === 'move';
    const part = stage === 'write' || comparePart && !matched ? motion('The part', before.site, actual.site) : '';
    const matchedCell = matched && trial.plan.pitch && actual.actor
      && actual.actor.some((value, index) => value !== step.to[index])
      ? `Its measured center is within the planned cell centered at ${previewPosition(step.to)}.` : '';
    const observed = [part, actor, matchedCell].filter(Boolean).join(' ');
    if (matched) return { verdict: 'supported', observed };
    const expected = comparePart ? `The projection placed the part at ${previewPosition(step.placed)} and the controlled piece at ${previewPosition(step.to)}.`
      : `The predicted position of the controlled piece was ${previewPosition(step.to)}.`;
    const knownPositions = premise && !!actual.actor && (!comparePart || !!actual.site);
    return { verdict: knownPositions ? 'refuted' : 'undecided', observed: observed ? `${observed} ${expected}`
      : `The return leaves the expected positions unconfirmed. ${expected}` };
  }
  const mobility = outcome.mobilityProbe;
  if (mobility && !mobility.won) {
    const moved = mobility.outcomes.flatMap(part => part.status === 'moved' && part.actual
      ? [`from ${previewPosition(part.at)} to ${previewPosition(part.actual)}`] : []);
    if (moved.length) return { verdict: 'supported', observed: `The command moved ${moved.length} tracked ${moved.length === 1 ? 'part' : 'parts'} ${moved.join(' and ')}.` };
    if (mobility.outcomes.every(part => part.status === 'still')) return { verdict: 'refuted', observed: 'All tracked parts stayed in place after this command.' };
    const observed = mobility.outcomes.find(part => part.status === 'unobserved');
    if (observed) {
      const stationary = mobility.outcomes.filter(part => part.status === 'still').length;
      const known = stationary === 1 ? 'One tracked part stayed in place. '
        : stationary > 1 ? `${stationary} tracked parts stayed in place. ` : '';
      const color = mobilityPartColor(observed, before);
      const part = color ? `the ${color} part` : 'the part';
      const reason = observed.matchingCount !== observed.previousCount
        ? `Across the tracked board, the count of parts with its color and outline changed from ${observed.previousCount} to ${observed.matchingCount}. The comparison accepts rotated or reflected copies.`
        : 'The same number of parts with its color and outline are visible, but the return leaves their individual positions uncertain.';
      return { verdict: 'undecided', observed: `${known}SIC could not follow ${part} from ${previewPosition(observed.at)}. ${reason}` };
    }
    return { verdict: 'undecided', observed: 'The return did not identify a moved part among the candidates.' };
  }
  const indicator = outcome.unreadIndicator;
  if (indicator && indicator.status !== 'inapplicable') {
    const site = pointLabel(indicator.test.cue.site);
    if (indicator.status === 'realized') return { verdict: 'supported', observed: `The piece arrived at the indicated position ${site}.` };
    if (indicator.actual) return { verdict: 'refuted', observed: `The piece was at ${pointLabel(indicator.actual)} after this command. The indicated arrival was ${site}.` };
    return { verdict: 'undecided', observed: 'SIC could not locate the piece in this return, so the indicated arrival remains unverified.' };
  }
  const preview = outcome.witnessedPreview;
  if (preview && preview.status !== 'inapplicable') {
    const site = previewPosition(preview.forecast.indicated);
    if (preview.status === 'realized') return { verdict: 'supported',
      observed: `The predicted piece moved and covered the indicated position at ${site}. The matching pieces kept their positions.` };
    if (preview.actual) return { verdict: 'refuted',
      observed: `The tracked piece was at ${previewPosition(preview.actual)} after the command. The marker at ${site} did not predict a new arrival for it.` };
    return { verdict: 'undecided', observed: `SIC could not match the tracked piece in this return. Its arrival at ${site} remains open.` };
  }
  const territory = outcome.territorial;
  if (territory && !territory.won) {
    if (territory.crossed && territory.landed) return { verdict: 'supported', observed: `The piece reached ${pointLabel(territory.landed)} inside the region being tested.` };
    if (territory.stage === 'displace' && territory.success && territory.marker) {
      return { verdict: 'supported', observed: `The nearby part moved to the predicted position ${pointLabel(territory.marker)}. Entry to the region still needs a test.` };
    }
    if (territory.stage === 'land' && territory.landed) {
      return { verdict: 'refuted', observed: `The piece was at ${pointLabel(territory.landed)} after the command, outside the region being tested.` };
    }
  }
  const transfer = outcome.transfer;
  if (transfer && !transfer.official) {
    if (transfer.matched) return { verdict: 'supported',
      observed: transfer.stage === 'prepare' ? 'The piece and the two sites reached their projected arrangement. The crossing still needs a test.'
        : `The piece reached the projected position ${pointLabel(transfer.to)}.` };
    if (transfer.actual && !transfer.geometry) return { verdict: 'refuted', observed: 'The two sites did not reach the positions required for the transfer test.' };
    if (transfer.actual) return { verdict: 'refuted', observed: `The piece was at ${pointLabel(transfer.actual)} after the command. SIC expected ${pointLabel(transfer.to)}.` };
    return { verdict: 'undecided', observed: 'SIC could not identify the piece after this command. Its projected arrival remains unverified.' };
  }
  return undefined;
}

const cursorFindings: Readonly<Record<string, import('../logos-engine/v6-native-types.ts').NativeRecordResult['resolutionFinding']>> = {
  cursor_mark_transferred: { verdict: 'supported', observed: 'The selection mark left the first piece and appeared on the clicked piece.' },
  cursor_mark_prediction_refuted: { verdict: 'refuted', observed: 'The selection mark did not transfer to the clicked piece as predicted.' },
  cursor_click_visually_unchanged: { verdict: 'undecided', observed: 'The click produced no visible change. A movement test can still check which piece responds.' },
  selection_changed_pending_motor: { verdict: 'undecided', observed: 'The click changed the display. A movement test is needed to identify which piece now receives the controls.' },
  selection_bodies_unresolved: { verdict: 'undecided', observed: 'SIC could not reliably match the pieces before and after this click.' },
  new_cursor_moved_while_previous_cursor_stayed: { verdict: 'supported', observed: 'The clicked piece moved while the previously selected piece stayed on its square.' },
  advanced_selected_subject_preserving_previous_placement: { verdict: 'supported', observed: 'The selected piece moved again while the earlier placement stayed in place.' },
  alternative_moved_selected_subject_preserving_previous_placement: { verdict: 'supported', observed: 'The alternative direction moved the selected piece and kept the earlier placement.' },
  cursor_move_blocked_try_another_direction: { verdict: 'undecided', observed: 'The board stayed the same after this direction. Try a different direction to check which piece is selected.' },
  cursor_control_unconfirmed: { verdict: 'undecided', observed: 'This return did not establish that only the clicked piece responded.' },
};

const comparisonFindings: Readonly<Record<string, import('../logos-engine/v6-native-types.ts').NativeRecordResult['resolutionFinding']>> = {
  differential: { verdict: 'supported', observed: 'The two recorded trials showed different effects for the same command after changing the preparation.' },
  no_differential: { verdict: 'undecided', observed: 'SIC has yet to establish a reliable difference between the two conditions.' },
  precondition_failed: { verdict: 'refuted', observed: 'The preparation did not reproduce the arrangement required for the comparison.' },
  control_replicated: { verdict: 'supported', observed: 'The command on its own reproduced its earlier effect.' },
};

const localComparisonFindings: Readonly<Record<string, import('../logos-engine/v6-native-types.ts').NativeRecordResult['resolutionFinding']>> = {
  local_capacity_control_matched: { verdict: 'supported', observed: 'Without preparation, the comparison site showed a different response from the one predicted for the prepared board.' },
  local_capacity_control_refuted: { verdict: 'refuted', observed: 'The predicted response also appeared without preparation.' },
  local_capacity_prepare_matched: { verdict: 'supported', observed: 'The preparation reproduced the measured local change at the first site.' },
  local_capacity_prepare_refuted: { verdict: 'refuted', observed: 'The preparation failed to reproduce the measured local change at the first site.' },
  local_capacity_test_matched: { verdict: 'supported', observed: 'After preparation, the second site matched the predicted response. Its earlier unprepared return differed.' },
  local_capacity_test_refuted: { verdict: 'refuted', observed: 'The second site failed to show the projected prepared response.' },
  local_capacity_use_matched: { verdict: 'supported', observed: 'The third site reproduced the effect seen after the same sequence of local changes.' },
  local_capacity_use_refuted: { verdict: 'refuted', observed: 'The third site differed from the response seen after the earlier preparation.' },
};

const labels: Record<Experiment['phase'], string> = {
  investigateContactFrontier: 'Test a contact that could change access to a visible destination',
  composeObservedTransport:'Test whether repositioning a piece makes both marked sites reachable',
  testLandmarkPlacement:'Test whether placing one subject first enables a second arrival while it stays there',
  selectMarkedCursor:'Test whether clicking a matching piece transfers the distinctive cursor mark',
  verifyMarkedCursor:'Measure whether the newly selected piece moves while the previous piece stays in place',
  advanceSelectedCursor:'Use the verified control to advance the selected subject while preserving the other placement',
  repairSelectedCursor:'Try another movement while the previously placed subject remains fixed',
  testConfiguration:'Combine two or more observed controls to test a configuration still unexplored',
  localCapacity:'Test a local change that should enable a new response at another site',
  seekTerminalContact:'Test whether reaching the visible mark advances the level',
  useRelativePlacement:'Change the relative positions of jointly controlled pieces to open a route to a scoring contact',
  seekMissingCue:'Explore an untested movement to look for the mark that enabled a previous action',
  positionForOperation:'Reach the relative position where a previous operation changed a visible feature',
  usePositionedOperation:'Test the previous operation at the reached position and inspect the feature',
  testScoringContact:'Test whether a measured move onto a single visible target completes the level',
  testMechanismMobility:'Test an untried control for moving a persistent part after a repeated return',
  reconfigureMechanism:'Test whether moving a mechanism opens access beyond a stagnant return',
  unreadIndicator:'Test a command while the possible arrival of this subject is displayed',
  witnessedPreview:'Test whether this subject reaches the indicated site using its witnessed action',
  occupancy:'Test where a prepared part allows another part to arrive and act',
  territorialAccess:'Test an access to a region beyond the measured walking boundary',
  activateResponse:'Test what a command can move after another component was repositioned',
  inverseFrame:'Place a learned reference to reach a predicted destination and continue from it',
  instrumentSite:'Test the control at a new spatial binding and compare what becomes reachable',
  transportControl: 'Test which component inherits a command when the original configuration is restored',
  placedExchange: 'Place a movable partner to reach and use a predicted destination',
  configuredTransfer: 'Test the predicted destination and next move after configuring two sites',
  conditionSetup: 'Place a partner where the observed spatial conditions predict a motion',
  conditionTrigger: 'Compare the predicted motion with the inactive control at the original placement',
  conditionUse: 'Test the predicted use of the newly reached location',
  delayedProbe: 'Test a matched control program after moving or changing its preparation',
  frontierRoute:'Return along witnessed edges to an unanswered experiment',
  frontierProbe:'Try a previously unmeasured control at its selected configuration',
  frontierConsequence: 'Exercise the use made available by the prepared landing',
  frontierUse:'Test the predicted continuation of the newly measured transition',
  projection: 'Test a projected arrangement, arrival and subsequent action',
  capabilityUse: 'Exercise the predicted new access furnished by the invented capability',
  capabilityStep: 'Test a new capability derived from witnessed operators',
  accessContinue: 'Exercise an untested command at the predicted destination',
  accessSetup: 'Arrange the measured bodies for a predicted destination',
  accessTrigger: 'Test the destination derived from this spatial configuration',
  prepare: 'Prepare a second condition for an action with a measured baseline',
  probe: 'Measure B after A from the matched starting scene',
  control: 'Measure B alone from the original starting scene',
  confirmControl: 'Predict and independently repeat the B-only control',
  confirmA: 'Recreate the preparation of the controlled experiment',
  confirmB: 'Test the prediction for B after the preparation',
  reuseA: 'Apply a verified preparation to reach an untested continuation',
  reuseB: 'Use the learned effect and check the predicted landing',
  route: 'Follow a witnessed transition to the controlled experiment',
  inverse: 'Test an inverse learned from public returns and verify the exact experimental origin',
  explore: 'Test a new continuation at the reached destination',
  position: 'Test an accessible arrangement with a visible landmark',
  positionB: 'Measure B at the reached arrangement',
  deriveControl: 'Measure the unprepared control at the proposed new site',
  deriveA: 'Recreate the learned change at the new site',
  deriveB: 'Test the derived prediction at the new site',
  carry: 'Move the changed object while preserving its measured state',
  carryB: 'Test the transported change against the control from this destination',
};
import { completionContacts, reviewPreparedContact } from './terminal-contact.ts';
import { observeMatchedReceivers } from './receiver-completion.ts';
import {exposedUnderParts} from './controlled-parts.ts';
export function createPreparedEffects(informationPreference?: InformationPreference, limits?: { maxDepth: number; maxNodes: number },
  reviewRouteCompletion?: RouteCompletionReview): NativeFamily<Offer> {
  const comparePreparations=informationPreference?.mode==='active' &&
    informationPriority({strategy:'motion_contrast',distinctOutcomes:2},informationPreference)>0;
  const recallMotions=comparePreparations && informationPreference?.strategy==='bind_earlier_motions_to_registered_subjects';
  const bridgeSeries=recallMotions || comparePreparations && informationPreference?.strategy==='compose_a_sustained_crossing';
  const prioritizeCoverage=bridgeSeries || comparePreparations && informationPreference?.strategy==='prefer_a_verified_coverage_experiment';
  const prepareStance=prioritizeCoverage || comparePreparations && informationPreference?.strategy==='prepare_a_contact_stance';
  const testBodyContact=prepareStance || comparePreparations && informationPreference?.strategy==='test_contact_on_another_subject';
  const planCoverage=testBodyContact || comparePreparations && informationPreference?.strategy==='maintain_access_by_composing_piece_effects';
  const followMarkedPose=planCoverage || comparePreparations && informationPreference?.strategy==='follow_a_marked_displacement';
  const verifyPoseChange=followMarkedPose || comparePreparations && informationPreference?.strategy==='verify_control_across_pose_changes';
  const retrySelection=verifyPoseChange || comparePreparations && informationPreference?.strategy==='challenge_recurrent_placements';
  const stageRegions=retrySelection || comparePreparations && informationPreference?.strategy==='compose_transport_by_region';
  const composeTransport=stageRegions || comparePreparations && informationPreference?.strategy==='compose_observed_transports';
  const transferFooting=composeTransport || comparePreparations && informationPreference?.strategy==='transfer_registered_footing';
  const prepareJoint=transferFooting || comparePreparations && informationPreference?.strategy==='prepare_joint_arrivals';
  const reconsiderDestination=prepareJoint || comparePreparations && informationPreference?.strategy==='reclassify_displaced_goal';
  const testPartner=reconsiderDestination || comparePreparations && informationPreference?.strategy==='test_partner_preparation';
  const planAfterSelection=testPartner || comparePreparations && informationPreference?.strategy==='plan_after_selection';
  const seekAccess=planAfterSelection || comparePreparations && informationPreference?.strategy==='indicated_access';
  const prepareArrival=seekAccess || comparePreparations && informationPreference?.strategy==='paired_arrival';
  let m = initialMemory(0);
  const interruptedWalks = new WeakMap<Offer, { ref: string; focus: NonNullable<ReturnType<typeof reviewInterruptedWalk>['focus']> }>();
  let checkpoint: typeof m | undefined;
  let borrowed = false;
  function restoreCopiedMemory(value: typeof m) {
    m = value;
    borrowed = false;
    m.delayed ??= newDelayedMemory();
    m.frontier ??= {...newFrontierMemory(),lastEdge:m.turns,lastScene:m.turns};
    m.projection ??= newProjectionMemory();
    m.space ??= newSpatialMemory();
    m.equations ??= freshCapabilities();
  }
  function workingMemory() {
    if (borrowed) restoreCopiedMemory(copyNativeValue(m));
    return m;
  }
  function enter(o:NativeObservation){
    if(m.epoch===o.level_epoch)return;
    const { previewCarry, localCarry, contactFrontier, transportRetry } = m;
    const lessons = [...(contactFrontier?.inheritedSupports ?? []), ...(contactFrontier?.supportLessons ?? [])]
      .map(law => ({...law, appearance:law.appearance ?? contactFrontier?.appearances?.[law.role]}));
    m = initialMemory(o.level_epoch);
    m.localCapacity = nextLocalLevel(localCarry);
    m.previewLearning = acceptPreviewCarry(previewCarry, o);
    m.contactFrontier = inheritFrontierContacts(contactFrontier?.contactEvidence, m.previewLearning, lessons);
    if (Object.keys(m.previewLearning.bindings).length && contactFrontier?.relayControl) m.contactFrontier.relayControl=contactFrontier.relayControl;
    if (m.previewLearning.terminal?.length && contactFrontier?.passengerWitnesses)
      m.contactFrontier.inheritedPassengers = {...contactFrontier.passengerWitnesses};
    if (transportRetry?.epoch === o.level_epoch) {
      m.transportRetry = transportRetry;
      m.contactFrontier.recoveredEdges = transportRetry.edges;
      m.contactFrontier.repair = transportRetry.repair;
    }
  }
  function acquire(
    b: NativeObservation,
    a: NativeObservation,
    cmd: NativeCommand,
    rows: NativeRows,
    next: NativeRows,
    x?: Experiment,
    observeContactReturn?: (result: string) => void,
  ) {
    workingMemory();
    enter(b);
    let transportResult:string|undefined;
    if(!x?.relative && m.relativeMotion?.active)delete m.relativeMotion.active;
    const learning=m.previewLearning??=newPreviewLearning();
    if(a.levels_completed>b.levels_completed){const contacts=completionContacts(learning,b,a,visualLayout(b,rows),observedCommandKey(cmd));if(contacts.length)learning.terminal=contacts;}
    if(a.levels_completed>b.levels_completed&&m.localCapacity)m.localCarry=nextLocalLevel(m.localCapacity);
    const boundary=carryPreviewBindings(learning,b,a);
    if(boundary)m.previewCarry=boundary;
    if(b.level_epoch===a.level_epoch&&b.state===a.state&&b.levels_completed===a.levels_completed){
      if(cmd.data.x!==undefined || m.contactFrontier?.pendingControl)rememberRelayControl(m.contactFrontier??=newContactMemory(),b,a,cmd.action_ref,cmd.data);
      const before=visualLayout(b,rows),after=visualLayout(a,next);
      const key=observedCommandKey(cmd);
      if(retrySelection&&x?.landmark)recordPlacementVisit(m.placementVisits??={edges:{},tested:{}},x.landmark,b.frame_hash,a.frame_hash,a.observation_ref);
      if(x?.cursorTrial?.recurrentPlacement&&m.placementVisits)m.placementVisits.tested[x.cursorTrial.recurrentPlacement.key]=true;
      if(composeTransport&&b.available_action_refs.includes('ACTION6')){
        if(recallMotions&&!m.transportLearning&&b.frame_hash!==a.frame_hash&&/^ACTION[1-4]$/.test(key))
          retainMotion(m.priorMotions??={},key,rows,next,a.observation_ref);
        if(!m.transportLearning&&cmd.action_ref==='ACTION6'&&cmd.data.x!==undefined&&cmd.data.y!==undefined){
          const selected=detectTransportSelection(before,rows,next,[cmd.data.x,cmd.data.y],a.observation_ref);
          if(selected)m.transportLearning=selected;
        }
        if(m.transportLearning)transportResult=observeTransport(m.transportLearning,rows,next,key,a.observation_ref,x?.cooperative?.coverage||x?.cooperative?.crossing?undefined:x?.cooperative);
        if(planCoverage){
          if(!m.coverage && x?.cursorTrial?.stage==='select' && cmd.action_ref==='ACTION6'){
            const scene=registerCoverage(rows,next,x.cursorTrial.source.box,x.cursorTrial.target.box,a.observation_ref);
            if(scene)m.coverage=scene;
          }
          if(testBodyContact&&!m.coverage&&m.transportLearning&&cmd.action_ref==='ACTION6'){
            const recovered=registerCoverageFromControl(rows,next,m.transportLearning,a.observation_ref);
            if(recovered)m.coverage=recovered;
          }
          if(bridgeSeries&&!m.coverage&&m.transportLearning){
            const transport=m.transportLearning;
            if(!m.crossing&&cmd.action_ref==='ACTION6'){
              const scene=registerCrossing(transport,rows);
              if(scene){
                m.crossing=scene;
                if(recallMotions&&m.priorMotions)recoverRegisteredMotions(transport,m.priorMotions);
                for(const [op,v] of Object.entries(m.cursorSelection?.bearings??{})){
                  if(!transport.motors[op]&&Math.abs(v.dx)+Math.abs(v.dy)===transport.grid.pitch&&(v.dx===0||v.dy===0))
                    transport.motors[op]={dx:Math.sign(v.dx),dy:Math.sign(v.dy),ref:v.ref};
                }
              }
            }
            if(m.crossing){
              const observed=observeCrossing(m.crossing,transport,rows,next,key,a.observation_ref,x?.cooperative?.crossing?x.cooperative:undefined);
              if(observed)transportResult=observed;
            }
          }
          if(m.coverage){
            if(testBodyContact)m.coverage.testContacts=true;
            if(prepareStance)m.coverage.prepareStance=true;
            const outcome=observeCoverage(m.coverage,rows,next,key,a.observation_ref,x?.cooperative?.coverage?x.cooperative:undefined);
            if(outcome)transportResult=outcome;
          }
        }
      }
      if(comparePreparations && /^ACTION[5-7]$/.test(key))
        retainSituatedOperations(learning,observedSituatedOperations(learning,b,a,before,after,key));
      if(learning.terminal?.length)observeContactDisplacement(m.contactFrontier??=newContactMemory(),learning,b,a,before,after,key);
      observePreviewBindings(learning,b,a,before,after,key,{before:rows,after:next});
      if(comparePreparations){
        if(prepareArrival && b.available_action_refs.includes('ACTION6')){
          m.landmarkMemory=observeLandmarks(m.landmarkMemory,before,after,b.observation_ref);
          if(planAfterSelection)m.landmarkMemory.planAfterSelection=true;
          if(testPartner)m.landmarkMemory.testPartner=true;
          if(reconsiderDestination)m.landmarkMemory.reconsiderDestination=true;
          if(prepareJoint)m.landmarkMemory.prepareJoint=true;
          if(transferFooting)m.landmarkMemory.transferFooting=true;
        }
        if(seekAccess&&m.landmarkMemory)observeLandmarkAccess(m.landmarkMemory,before,after,b,a,rows,next,key,x?.landmark);
        observeCueCondition(learning,b,a,before,after,key);
        if(limits && learning.terminal?.length)observeRelativeMotion(m.relativeMotion??={models:{}},learning.terminal,b,a,rows,before,after,key,learning.partMotion);
      }
      exposedUnderParts(learning,b,a,rows,next,before,after);
    }
    if (!x && (b.level_epoch !== a.level_epoch || b.state !== a.state)) return null;
    if(verifyPoseChange && b.available_action_refs.includes('ACTION6')){
      const cursor=m.cursorSelection??=newCursorMemory();cursor.verifyPoseChange=true;
      if(followMarkedPose)cursor.followMarkedPose=true;
    }
    const frontierResult=x?.contactProject ? recordFrontierContact(m.contactFrontier??=newContactMemory(),learning,b,a,rows,next,x.contactProject) : undefined;
    if (frontierResult) observeContactReturn?.(frontierResult);
    if(limits && m.contactFrontier?.inheritedSupports?.length) {
      const trial=x?.contactProject;
      if(!trial || frontierResult==='movement_refuted' || frontierResult==='contact_effect_refuted')
        observeStrandedTransport(m.contactFrontier,learning,b,a,rows,next,observedCommandKey(cmd),limits);
      else if(frontierResult==='object_displaced' && trial.project.purpose!=='reach_goal')
        observeStrandedTransport(m.contactFrontier,learning,b,a,rows,next,observedCommandKey(cmd),limits,trial);
    }
    if(!x?.contactProject && b.level_epoch===a.level_epoch && learning.partMotion)
      observeRegionArrival(m.contactFrontier??=newContactMemory(),learning,b,a,rows,next);
    const result=recordExperiment(m, b, a, cmd, rows, next, x);
    if(frontierResult && result)return {...result,result:frontierResult};
    if(x?.cooperative&&result)return {...result,result:a.levels_completed>b.levels_completed?'transport_official':transportResult??'transport_unresolved'};
    return result;
  }
  return {
    id: preparedEffectsId,
    propose: () => null,
    proposeInSubquestion(_group, entry, observation, rows, inputs, remaining, execution) {
      return this.proposeInGroup!(entry, observation, rows, inputs, remaining, execution);
    },
    async proposeInGroup(group, o, rows, inputs, remaining) {
      const continuation = group === continuePreparedControlGroup ? continuePreparedControl(m, o, rows, inputs) : null;
      if (group === continuePreparedControlGroup && !continuation) return null;
      const revalidatePreview = group === transferredPreviewGroup;
      if (revalidatePreview) group = evidencedPlanGroup;
      // Read-only refusals preserve the authoritative checkpoint. Helpers that
      // can retain a claim or construct a new scene receive the working copy.
      if (m.epoch !== o.level_epoch) {
        workingMemory();
        enter(o);
      }
      if(remaining<1)return null;
      const focused=group===coveragePlanGroup;
      if(focused){if(!prioritizeCoverage||!m.coverage&&!m.crossing)return null;group=evidencedPlanGroup;}
      const motorCount=o.available_action_refs.filter(ref=>/^ACTION[1-4]$/.test(ref)).length;
      const opening = !m.turns || (m.cursorSelection?.returns??0)>=2*Math.max(2,motorCount) ||
        (m.cursorSelection?.blocked?.length??0)>=2;
      const again = (!!m.cursorSelection?.motions.length || comparePreparations && !!m.cursorSelection?.oriented?.length) && (!m.cursorSelection?.verified
        || (m.cursorSelection.returns??0)>0 || !!m.cursorSelection.blocked?.length);
      const offeredCursor = group===recurrentExperimentGroup && (opening || again || m.cursorSelection?.pending) || group===evidencedPlanGroup && m.cursorSelection?.pending
        ? offerCursorTrial(workingMemory().cursorSelection??=newCursorMemory(),o,rows,!m.turns||!!m.configurationOpportunity,!opening,
          group===recurrentExperimentGroup ? informationPreference : undefined) : null;
      let placementSelection=offeredCursor;
      const previous=m.landmarkMemory?.previousControl;
      if(previous && !m.landmarkMemory?.active && !offeredCursor && !m.cursorSelection?.pending &&
        group===recurrentExperimentGroup && m.cursorSelection && informationPreference){
        const l=visualLayout(o,rows),actor=l[previous.moving],peer=l[previous.parked];
        if(actor?.length===1 && peer?.length===1 && peer[0]!.at.every((v,i)=>v===previous.at[i])){
          placementSelection=measuredReturnSelection(workingMemory().cursorSelection!,o,rows,actor[0]!.box,peer[0]!.box,previous.ref,informationPreference);
        }
      }
      const coverage=planCoverage&&group===evidencedPlanGroup&&m.coverage&&limits
        ?proposeCoverage(workingMemory().coverage!,rows,o.available_action_refs,limits.maxDepth,limits.maxNodes):undefined;
      const crossing=bridgeSeries&&group===evidencedPlanGroup&&m.crossing&&m.transportLearning&&limits
        ?proposeCrossing(workingMemory().crossing!,m.transportLearning,rows,limits.maxDepth,limits.maxNodes):undefined;
      if(focused&&!coverage&&!crossing)return null;
      const cooperative=coverage??crossing??(composeTransport&&group===evidencedPlanGroup&&m.transportLearning&&limits
        ? chooseTransport(workingMemory().transportLearning!,rows,limits.maxDepth,limits.maxNodes,stageRegions):undefined);
      let landmark=!cooperative && prepareArrival && limits && m.landmarkMemory && (group===evidencedPlanGroup && (m.landmarkMemory.active||m.landmarkMemory.redirect) || group===recurrentExperimentGroup && placementSelection?.stage==='select')
        ? proposeLandmark(workingMemory().landmarkMemory!,visualLayout(o,rows),o,rows,m.previewLearning?.partMotion??{},placementSelection,limits.maxNodes,seekAccess?limits.maxDepth:undefined):undefined;
      const challenge=landmark&&retrySelection&&m.placementVisits&&!m.cursorSelection?.pending
        ?challengePlacement(workingMemory().placementVisits!,landmark,o,visualLayout(o,rows)):undefined;
      const verifyChallenge=retrySelection&&m.cursorSelection?.pending?.recurrentPlacement&&offeredCursor;
      if(challenge||verifyChallenge)landmark=undefined;
      const cursor=cooperative?null:challenge??(landmark?.stage==='select_after_contact'?refreshedSelection(landmark,visualLayout(o,rows)):landmark?null:offeredCursor);
      if (!cooperative && !landmark && !cursor && !m.turns&&!m.localCapacity?.laws.length&&!Object.keys(m.previewLearning?.bindings??{}).length&&!m.previewLearning?.terminal?.length) return null;
      const missingCue=!!m.previewLearning?.cueSearch?.seeking;
      const justMovedLine=Object.values(m.relativeMotion?.models??{}).some(v=>v.contact?.latestDisplacement===o.observation_ref && !!v.contact?.freeWalk && !v.contact.contradicted);
      const repair=missingCue || justMovedLine || !!m.relativeMotion?.active || hasExperimentOpportunity(m);
      const relative=!cursor && repair && limits && group===evidencedPlanGroup && m.relativeMotion && m.previewLearning?.terminal?.length
        ? chooseRelativePlan(workingMemory().relativeMotion!,visualLayout(o,rows),o,rows,Object.fromEntries(m.previewLearning.terminal.map(w=>[w.marker,w.after])),limits,!missingCue) : null;
      const relay=!focused && group===evidencedPlanGroup && limits && m.previewLearning && m.contactFrontier?.relayControl ? proposeRelayContact(workingMemory().contactFrontier!,m.previewLearning,o,rows,limits):null;
      const contactProject=relay??(!focused && !cooperative && !landmark && !cursor && limits && group===evidencedPlanGroup && m.previewLearning && (m.previewLearning.terminal?.length || m.contactFrontier?.arrival || m.contactFrontier?.active)
        ? proposeFrontierContact(workingMemory().contactFrontier??=newContactMemory(),m.previewLearning,o,rows,limits):null);
      if (!contactProject && !cooperative && !landmark && !cursor && !relative && group === evidencedPlanGroup && !mayPursueWitnessedEffect(m)) return null;
      const localOpportunity=group===recurrentExperimentGroup && !!m.localCapacity &&
        (stalledLocal(m.localCapacity,o.frame_hash) || revisitedChoice(m.localCapacity,o.frame_hash) ||
          canCompareAnotherPreparation(m.localCapacity,o.frame_hash));
      const configurationOpportunity=(group===recurrentExperimentGroup || group===exhaustedGroup) &&
        (!!m.configurationOpportunity || m.comparison?.questions?.[0]?.source===o.observation_ref) &&
        (m.configurations?.factors.length??0)>=2;
      if (!landmark && !cursor && group === recurrentExperimentGroup && !hasExperimentOpportunity(m) && !localOpportunity && !configurationOpportunity) return null;
      const available = [...inputs];
      for (const op of o.available_action_refs)
        if (op !== 'ACTION6' && !available.some((c) => c.action_ref === op))
          available.push({ action_ref: op, data: {} });
      const experiment:Experiment|null = continuation ?? (contactProject ? {phase:'investigateContactFrontier',origin:-1,a:contactProject.step.op,b:contactProject.step.op,refs:[],rule:contactProject.project.purpose,contactProject} : cooperative ? {phase:'composeObservedTransport',origin:-1,a:cooperative.command,b:cooperative.command,
        refs:[],rule:cooperative.purpose,cooperative} : landmark ? {phase:'testLandmarkPlacement',origin:-1,a:landmark.command,b:landmark.command,refs:[],
        rule:landmark.joint?'prepare_every_indicated_arrival_before_the_common_operation':landmark.partnerTest?'retry_a_blocked_movement_after_changing_the_partner_placement':'compare_two_arrivals_with_a_preserved_first_contact',landmark,...(cursor?{cursorTrial:cursor}:{})} : cursor ? {
        phase:cursor.stage==='select'?'selectMarkedCursor':cursor.stage==='advance'?'advanceSelectedCursor':cursor.stage==='reroute'?'repairSelectedCursor':'verifyMarkedCursor',origin:-1,a:cursor.command,b:cursor.command,
        rule:cursor.beyondReturn?'test_if_the_recovered_movement_extends_beyond_the_previous_site':cursor.stage==='reroute'?'test_another_motor_after_the_verified_step_stalls':cursor.stage==='advance'?'reuse_measured_control_preserving_the_parked_subject':
          cursor.stage==='verify'?'test_whether_the_same_input_moves_the_clicked_body_while_the_old_body_stays':
          cursor.contrast?'compare_which_subject_responds_to_a_witnessed_motor_after_selection':
          'a_distinctive_colored_mark_on_a_homologous_piece_may_identify_the_controlled_cursor',refs:[],cursorTrial:cursor,
      } : relative ? {phase:'useRelativePlacement',origin:-1,a:relative.op,b:relative.op,rule:'open_a_route_by_changing_a_relative_placement',refs:[],relative} : selectExperiment(workingMemory(),o,available,group===exhaustedGroup,rows,localOpportunity,configurationOpportunity));
      if(!landmark&&!cursor&&group===recurrentExperimentGroup&&!hasExperimentOpportunity(m)&&!experiment?.localCapacity&&!experiment?.configurationTrial)return null;
      if (group === evidencedPlanGroup && revalidatePreview !== requiresPreviewRevalidation(experiment)) return null;
      if (!experiment || (!contactProject && !cooperative && !landmark && !cursor && group === evidencedPlanGroup && !witnessedObjective(experiment))) return null;
      const { a, b, phase } = experiment;
      const key=experimentCommand(experiment);
      const command = available.find((c) => observedCommandKey(c) === key) ?? (contactProject||cooperative||cursor||landmark?.partnerTest||landmark?.joint||experiment.configurationTrial||experiment.localCapacity||experiment.frame||experiment.activation||experiment.territorial||experiment.occupancy||experiment.mechanism||experiment.unreadIndicator||experiment.witnessedPreview ? repeatedFrameCommand(key,o,rows) : null);
      if (!command) return null;
      const ref = o.observation_ref,
        label = contactProject ? (contactProject.acquired ? 'Enter the changed site to verify that it now supports movement'
          : contactProject.project.preparations?.length ? 'Prepare the required footholds in order so the subject and the movable parts can reach their next positions'
          : contactProject.previousEntry ? 'Reuse the observed support change to connect another region'
          : contactProject.project.purpose==='reach_goal' ? 'Use the observed change in access to reach the witnessed destination'
          : contactProject.project.purpose==='test_contact' ? 'Approach the untested object in the newly reached region and measure its displacement'
          : 'Move an object to a boundary between regions and test whether crossing becomes possible') : cursor?.basis && cursor.stage==='select' ? 'Test a second subject at the scale of the observed movement' : experiment.frame?.plan.basis==='observed_preparation' ? 'Measure the response after a witnessed change of reference' : experiment.occupancy?.plan.preparedPreview ? 'Move the indicator to redirect the same action and measure the access it opens' : labels[phase],
        parent = 'G_official_completion';
      const positioned = experiment.terminalContact && 'operation' in experiment.terminalContact.witness
        ? experiment.terminalContact.witness : undefined;
      const evidence = [
        ...(positioned?.completionRef ? [positioned.completionRef] : []),
        ref,
        ...(contactProject?[contactProject.ref,...(contactProject.priorContact?[contactProject.priorContact]:[]),...(contactProject.previousEntry?[contactProject.previousEntry]:[])]:[]),
        ...(cooperative?.evidence??[]),
        ...(cursor?.evidence??[]),
        ...(landmark?[landmark.pair.ref,landmark.firstRef,...landmark.selection.evidence,...(landmark.access?.ref?[landmark.access.ref]:[])]:[]),
        ...(experiment.cue?.evidence??[]),
        ...(relative?[relative.learned,relative.contrast,relative.contact,...(relative.motorEvidence?[relative.motorEvidence]:[])]:[]),
        ...(experiment.configurationTrial?.evidence??[]),
        ...(experiment.localCapacity?[experiment.localCapacity.ref,...(experiment.localCapacity.controlRef?[experiment.localCapacity.controlRef]:[])]:[]),
        ...(experiment.localCapacity?.observedPrefix?Object.values(experiment.localCapacity.observedPrefix):[]),
        ...(experiment.localCapacity?.analogousUseRef?[experiment.localCapacity.analogousUseRef]:[]),
        ...(experiment.occupancy?.plan.preparedPreview?.priorRead?[experiment.occupancy.plan.preparedPreview.priorRead.before,experiment.occupancy.plan.preparedPreview.priorRead.after]:[]),
        ...(experiment.witnessedPreview?[experiment.witnessedPreview.witness.before,experiment.witnessedPreview.witness.after]:[]),
        ...(experiment.mechanism?.plan.witnessRefs??[]),
        ...(experiment.terminalContact?[experiment.terminalContact.witness.before,experiment.terminalContact.witness.after]:[]),
        ...(experiment.terminalContact?.blockedGoal ? [experiment.terminalContact.blockedGoal.before,experiment.terminalContact.blockedGoal.after] : []),
        ...experiment.refs.map(
          (r) =>
            ref.split(':revision:', 1)[0] +
            ':revision:' +
            r +
            ':frame:' +
            m.scenes[m.revisionScene[r]!]!.split('|')[0]
        ),
      ];
      const question = {
        kind: 'test_prepared_effect',
        scope: ref.split(':revision:', 1)[0]!,
        subjects: contactProject?[contactProject.actor,contactProject.project.role??contactProject.role,contactProject.step.op]:experiment.terminalContact?[experiment.terminalContact.witness.actor,experiment.terminalContact.witness.marker,experiment.terminalContact.op]:experiment.mobilityProbe ? [experiment.mobilityProbe.actor,...experiment.mobilityProbe.sites.map(s=>s.role),b] : experiment.mechanism ? [experiment.mechanism.plan.p,experiment.mechanism.plan.c,b] : experiment.unreadIndicator ? [experiment.unreadIndicator.cue.p,experiment.unreadIndicator.cue.r,b] : experiment.witnessedPreview ? [experiment.witnessedPreview.actor,experiment.witnessedPreview.indicator,b] : experiment.occupancy?.preview ? [experiment.occupancy.preview.indicator.role,...experiment.occupancy.preview.layout.map(v=>v.subject),b] : [a, b, experiment.rule, phase],
        parentObjective: parent,
        satisfactionContract: contactProject ? (contactProject.acquired?'can_enter_changed_site_or_remains_blocked':'compare_observed_subject_part_and_access_after_contact') : experiment.mobilityProbe ? 'compare_each_named_part_before_and_after_the_untried_control' : experiment.mechanism ? 'verify_the_displacement_of_the_named_mechanism_and_the_access_it_opens' : experiment.unreadIndicator||experiment.witnessedPreview||experiment.occupancy?.preview ? 'verify_the_future_layout_of_the_named_subjects_after_the_selected_action' : 'compare_the_public_effect_of_B_after_each_preparation',
      };
      if(phase==='testScoringContact')question.satisfactionContract='check_the_predicted_approach_and_then_measure_official_progress_at_contact';
      if(phase==='positionForOperation'||phase==='usePositionedOperation')
        question.satisfactionContract='test_the_previous_level_operation_at_its_observed_relative_position';
      if(relative){
        question.subjects=[relative.actor,relative.partner,relative.op];
        question.satisfactionContract='check_all_named_positions_then_replan_toward_the_scoring_contact';
      }
      if(experiment.cue){
        question.subjects=[experiment.cue.actor,experiment.cue.indicator,experiment.cue.operation];
        question.satisfactionContract='inspect_whether_the_required_mark_appears_after_the_untested_movement';
      }
      if(cursor){
        question.subjects=[cursor.source.box.join(','),cursor.target.box.join(','),String(cursor.ink)];
        question.satisfactionContract=cursor.stage==='select'
          ? cursor.contrast?'choose_between_previous_and_selected_subject_by_repeating_the_witnessed_command':'test_whether_the_distinctive_mark_transfers_to_the_clicked_peer'
          : cursor.stage==='reroute'?'verify_an_alternative_movement_with_the_previous_subject_still_parked':cursor.stage==='advance'?'verify_the_next_displacement_and_the_preserved_placement':'test_whether_the_new_cursor_moves_while_the_previous_one_stays';
      }
      if(landmark){
        question.subjects=[landmark.actor,landmark.peer,landmark.pair.role];
        question.satisfactionContract='verify_named_arrival_and_retained_partner_position';
      }
      if(cooperative){
        question.subjects=cooperative.from.subjects.map(String);
        question.satisfactionContract='verify_the_two_subjects_and_each_changed_support_after_every_step';
      }
      const equation = experiment.equation?.claim;
      const capability = equation
        ? {
            unknown: 'effect of the proposed program',
            kind: equation.kind,
            roles: equation.roles,
            initial: equation.initial,
            goal: equation.goal,
            derived_effect: equation.effect,
            control: equation.control,
            program: equation.program,
            opportunity: equation.opportunity,
            choices: experiment.equation!.choices,
          }
        : null;
      const projected = experiment.projection?.plan;
      const link=experiment.transfer?.plan;
      const imagined = experiment.instrument?.plan ?? experiment.transport?.plan ?? experiment.exchange?.program ?? (link ? {role:link.role,entry:link.entry,exit:link.exit,placement:link.prepare,arrival:link.desired,subsequent:link.following,alternatives:link.alternatives} : projected ? { roles: projected.roles, placement: projected.steps[projected.arrival]!.from,
        arrival: projected.steps[projected.arrival]!.to, continuation: projected.steps[projected.arrival+1], control: projected.steps[projected.arrival]!.control ?? null, goals: projected.goals, alternatives: experiment.projection?.alternatives ?? [] } : experiment.access
        ? {
            chosen: {
              actor: experiment.access.card.law.actor,
              trigger: experiment.access.card.law.op,
              launch: experiment.access.card.launch,
              placement: experiment.access.card.anchorAt,
              destination: experiment.access.card.destination,
              interest: experiment.access.card.interest,
              score: experiment.access.card.score,
            },
            alternatives: experiment.access.alternatives,
          }
        : null);
      const need = { ...question, id: sicNeedId(question), status: 'assigned', evidence };
      const witness =
        command.action_ref === 'ACTION6'
          ? await ObservedInputDomain.makeLocusWitness(o, rows, [command.data.x!, command.data.y!], {
              reason: label,
              evidence,
            })
          : null;
      const spatial=preparedSpatialSeries(experiment,o,rows,remaining,m.contactFrontier);
      const walking=spatial?undefined:preparedWalk(experiment,o,rows,remaining);
      const series=spatial??walking;
      const actions=series?.map(step=>step.command)??[command];
      const revision = mechanismRevision(m.lastMechanismRefutation, experiment.mechanism, ref)
        ?? (experiment.contactProject || experiment.mechanism ? walkingRevision(m.lastWalkInterruption, ref) : undefined);
      const explainStep = (index: number, explanation: Record<string, unknown> | null) => {
        const choice = selectorChoice(preparedChoiceRationale(experiment, index, evidence, m.configurations, rows,
          experiment.witnessedPreview ? previousPreviewContrast(m.previewLearning, o, experiment.witnessedPreview) : undefined), rows, ref);
        const detail: Record<string, unknown> = { ...explanation, ...(choice ? { choice } : {}) };
        return index === 0 && revision && !detail.revision ? { ...detail, revision } : detail;
      };
      return {
        status: 'proposed',
        kind: preparedEffectsId,
        actions, ...(spatial?{spatialSeries:spatial}:walking?{walkingSeries:walking}:{}),
        experiment,
        ...(group === recurrentExperimentGroup && isUnwitnessedDirectionalPreparation(experiment.localCapacity)
          ? { compare_public_frontier_first: true } : {}),
        ...(cooperative?{cooperativeTransportForecast:cooperative}:{}),
        ...(cursor ? {cursorSelectionForecast:{...cursor,...(cursor.contrast||cursor.stage==='reroute'||cursor.beyondReturn?{
          decisionMode:cursor.stage==='advance'?'continue_verified_plan':'explore_competing_explanations',
        }:{})}} : {}),
        ...(landmark ? {landmarkForecast:{stage:landmark.stage,role:landmark.pair.role,home:landmark.home,other:landmark.other,
          from:landmark.from,expected:landmark.expected,guard:landmark.guard,basis:landmark.basis,...(landmark.returnRef?{verifiedReturnSource:landmark.returnRef}:{}),
          ...(landmark.joint?{joint:landmark.joint}:{}),...(landmark.displaced?{displacedDestination:landmark.displaced}:{}),...(landmark.partnerTest?{partnerTest:landmark.partnerTest}:{}),...(landmark.access?{access:landmark.access.mobile?{
            purpose:landmark.access.purpose,cue:landmark.access.cue,pivot:landmark.access.mobile.pivot,motion:landmark.access.mobile.motion,
            first:landmark.access.mobile.path[0],length:landmark.access.mobile.path.length,reads:landmark.access.mobile.path.filter(s=>s.read).length,examined:landmark.access.mobile.examined
          }:landmark.access}:{}),
          alternatives:['subject_approaches_with_partner_parked','approach_or_preservation_fails']}} : {}),
        ...(relative ? {relativePlacementForecast:relativeReceipt(relative)} : {}),
        ...(experiment.configurationTrial ? {configurationForecast:experiment.configurationTrial} : {}),
        ...(experiment.localCapacity ? {localCapacityForecast:experiment.localCapacity} : {}),
        ...(experiment.cue ? {cueSearchForecast:{...experiment.cue,decisionMode:'explore_competing_explanations',outcomes:['cue_becomes_visible','cue_remains_absent']}} : {}),
        ...(experiment.instrument ? { instrumentForecast: experiment.instrument.plan, instrumentPosition: experiment.instrument.predicted } : {}),
        ...(experiment.terminalContact ? {terminalContactForecast: {
          ...experiment.terminalContact,
          ...(positioned ? {decisionMode:'explore_competing_explanations',
            operation:positioned.operation,
            alternatives:['named_feature_changes_at_site','named_feature_remains_at_site'],
          } : {}),
        }} : {}),
        ...(contactProject ? {contactFrontierForecast:{purpose:contactProject.project.purpose,role:contactProject.project.role??null,
          ...(m.contactFrontier?.repair ? {afterReset:{checkpoint:m.contactFrontier.repair.frame,
            excludedPush:m.contactFrontier.repair.edge, alternativeLength:m.contactFrontier.repair.project.steps.length}} : {}),
          ...(contactProject.relay?{relay:{...contactProject.relay.plan.design,control:contactProject.priorContact,
            cargo:contactProject.relay.witness,peerFrom:contactProject.relay.plan.steps[0]?.peerFrom,peerTo:contactProject.relay.plan.steps[0]?.peerTo}}:{}),
          ...(contactProject.project.landing?{landing:contactProject.project.landing}:{}),
          ...(contactProject.project.passenger?{passenger:contactProject.project.passenger}:{}),
          site:contactProject.project.site,...(contactProject.project.preparations?{preparations:contactProject.project.preparations}:{}),from:contactProject.step.from,to:contactProject.step.to,
          next:contactProject.step.op,remaining:contactProject.project.steps.length,verifyEntry:contactProject.acquired,previousEntry:contactProject.previousEntry,priorContact:contactProject.priorContact,
          width:contactProject.width,part:contactProject.step.role??null,
          alternatives:contactProject.step.passenger && contactProject.step.boundary?['remote_deposit_changes_support','arrival_stays_blocked']:
            contactProject.step.passenger?['passive_part_transfers_alone','part_stays_at_source']:
            contactProject.acquired?['subject_enters_changed_cell','entry_remains_blocked']:
            contactProject.step.role?['part_moves','part_changes_at_boundary','contact_is_blocked']:['subject_reaches_stance','predicted_access_is_blocked']}}:{}),
        ...(experiment.mobilityProbe ? {mobilityForecast:experiment.mobilityProbe} : {}),
        ...(experiment.mechanism ? {mechanismForecast:experiment.mechanism} : {}),
        ...(experiment.unreadIndicator ? {indicatorProbeForecast:experiment.unreadIndicator} : {}),
        ...(experiment.witnessedPreview ? {witnessedPreviewForecast:experiment.witnessedPreview} : {}),
        ...(experiment.occupancy ? {occupancyForecast:experiment.occupancy} : {}),
        ...(experiment.occupancy?.preview ? {morphologicalPreview:experiment.occupancy.preview} : {}),
        ...(experiment.territorial ? {territoryForecast:experiment.territorial} : {}),
        ...(experiment.activation ? {activationForecast:experiment.activation} : {}),
        ...(experiment.frame ? {frameForecast:experiment.frame} : {}),
        ...(experiment.retained ? {retainedForecast: experiment.retained} : {}),
        ...(experiment.transport ? { transportForecast: experiment.transport.plan } : {}),
        ...(experiment.exchange ? { exchangeForecast: experiment.exchange.program } : {}),
        ...(imagined ? { spatial_forecast: imagined } : {}),
        ...(experiment.delayed ? { conditional_program: experiment.delayed } : {}),
        ...(experiment.frontier ? { reachable_experiment: experiment.frontier } : {}),
        ...(experiment.condition ? { conditional_placement: experiment.condition } : {}),
        ...(capability ? { capability_equation: capability } : {}),
        steps: series ? series.map((step, index) => ({ action: step.command, expected_after: step.to, resolutionExplanation: explainStep(index, contactGoalExplanation(experiment, index)
          ?? (experiment.contactProject ? passagePreparation(experiment.contactProject, index) : undefined)
          ?? (experiment.mechanism ? mechanismExplanation(experiment.mechanism, index) : undefined) ?? {
          why: `The selected experiment uses a specific stance. This measured move is step ${index + 1} toward the stance fixed by that plan.`,
          expected: 'The piece should reach the next square while the experiment’s other conditions stay in place.',
        }) })) : [{ action: command, expected_after: null, ...(witness ? { point_binding: witness } : {}),
          resolutionExplanation: explainStep(0, contactGoalExplanation(experiment, 0) ?? preparedExplanation(experiment, m.configurations, o) ?? null) }],
        binding: { observation_ref: ref, level_epoch: o.level_epoch },
        ...(continuation ? { prepared_control_continuation: { observation_ref: ref, level_epoch: o.level_epoch, command } } : {}),
        sicSituationCard: {
          strategy: phase,
          need: label,
          situation: label,
          mode: contactProject?.project.purpose==='reach_goal' || cooperative?.open.length===0 || cursor?.stage==='advance' || relative?.purpose==='reach_scoring_contact' ? 'solving' : 'exploration',
          evidence,
          agenda: [],
        },
        compositions: [
          { id: need.id, observed: false, open_question: label, relations: ['contributes_to:' + parent] },
        ],
        question: {
          reason: label,
          hypothesis_refs: evidence,
          ...(imagined ? { spatial_forecast: imagined } : {}),
          ...(capability ? { capability_equation: capability } : {}),
        },
        route_refs: evidence,
        sicLocalDecision: { strategy: phase, objective: { id: need.id, label, parent }, need },
        bundle_template: {
          operation_key: 'OP18',
          composition_ref: need.id,
          objective_ref: parent,
          purpose: label,
          evidence,
          preconditions: {},
          preserve_refs: [],
          actions,
          outcome_guard: { path: ['value'], contains: need.id },
        },
      };
    },
    before(p, i, packet, o) {
      const spatial=p.spatialSeries?.[i];
      if(spatial){
        const admitted=(i>0 || p.binding?.observation_ref===o.observation_ref) && spatialStance(p.experiment,spatial,i,o,packet.frame_rows,false);
        return {admitted,reason:admitted?'spatial_premise_confirmed':'participant_pose_changed'};
      }
      const step=p.walkingSeries?.[i];
      if(step){
        const admitted=(i>0 || p.binding?.observation_ref===o.observation_ref) && walkingPremise(step,packet.frame_rows) && preparedStance(p.experiment,i,o,packet.frame_rows,false);
        return {admitted,reason:admitted?'observed_walk_still_available':'walk_premise_changed'};
      }
      const admitted = i === 0 && p.binding?.observation_ref === o.observation_ref;
      return { admitted, reason: admitted ? 'matched_preparation_bound' : 'stale_preparation' };
    },
    after(p, i, b, a, first, next) {
      const spatial=p.spatialSeries?.[i];
      if(spatial){
        const boundary=b.level_epoch!==a.level_epoch || a.levels_completed>b.levels_completed;
        const matched=spatialStance(p.experiment,spatial,i,a,next,true);
        return {matched:boundary||matched,seal_prefix:boundary||!matched,reason:boundary?'official_boundary':matched?spatial.kind+'_pose_confirmed':'participant_pose_changed'};
      }
      const step = p.walkingSeries?.[i];
      if (step) {
        const boundary = b.level_epoch !== a.level_epoch || a.levels_completed > b.levels_completed;
        const arrived = preparedStance(p.experiment, i, a, next, true);
        const matched = walkingReturn(step, first, next, arrived);
        const contact = p.experiment.contactProject;
        const target = contact && !contact.acquired ? contact.project.steps[i]?.to : undefined;
        const square = contact && target !== undefined
          ? `row ${Math.floor(target / contact.width) + 1}, column ${target % contact.width + 1}` : undefined;
        let observed: string | undefined;
        if (!boundary && !matched) {
          const review = b.state === a.state ? reviewInterruptedWalk(step, first, next, arrived, square) : undefined;
          observed = review?.observed ?? describeInterruptedWalk(arrived, square);
          if (review?.focus) interruptedWalks.set(p, { ref: a.observation_ref, focus: review.focus });
        } else if (!boundary && square && contact?.project.purpose === 'reach_goal') {
          const { site } = contact.project;
          const destination = `row ${Math.floor(site / contact.width) + 1}, column ${site % contact.width + 1}`;
          observed = `The controlled piece reached ${square}.${target !== site ? ` The mark at ${destination} remains ahead.` : ''}`;
        }
        return { matched: boundary || matched, seal_prefix: boundary || !matched,
          reason: boundary ? 'official_boundary' : matched ? 'walk_confirmed' : 'walk_observation_changed',
          ...(observed ? { observed } : {}) };
      }
      const won = a.levels_completed > b.levels_completed;
      return {
        matched: won ? true : null,
        seal_prefix: true,
        reason: won ? 'official_boundary' : 'measure_prepared_return',
      };
    },
    observePublicOutcome(b, a, c, r, n) {
      acquire(b, a, c, r, n);
    },
    record(b, a, c, r, n, p, index, frames) {
      const trial=p.walkingSeries||p.spatialSeries?preparedExperimentAt(p.experiment,index,b):p.experiment;
      const configurationReview = reviewConfigurationTrial(trial.configurationTrial, m.configurations, b, a, r, n, frames);
      let contactOutcome: string | undefined;
      const outcome = acquire(b, a, c, r, n, trial, result => { contactOutcome = result; });
      const proof = m.contactFrontier?.deadlock;
      const localFinding = outcome && trial.localCapacity && a.level_epoch === b.level_epoch
        && a.state === b.state && a.levels_completed === b.levels_completed ? localComparisonFindings[outcome.result] : undefined;
      const returnFinding = outcome && a.level_epoch === b.level_epoch && a.state === b.state && a.levels_completed === b.levels_completed
        ? reviewPreparedControl(outcome, { before: r, after: n }) ?? measuredPreparationFinding(outcome, b) : undefined;
      const unresolvedPreview = returnFinding?.verdict === 'undecided' && outcome?.witnessedPreview?.status === 'unobserved'
        ? compareUnobservedPreview(outcome.witnessedPreview.forecast, b, n, frames) : undefined;
      const measuredFinding = returnFinding && unresolvedPreview
        ? { ...returnFinding, observed: `${unresolvedPreview.observed} ${returnFinding.observed}` } : returnFinding;
      const unchangedBaseline = outcome?.result === 'control_replicated' && trial.expected === 'still' && b.frame_hash === a.frame_hash;
      const baselineFinding = unchangedBaseline ? { verdict: 'supported' as const,
        observed: 'The command left the settled board unchanged, matching the earlier test from the starting arrangement.' } : undefined;
      const selectionFinding = outcome?.cursorFocus ? cursorFindings[outcome.result] : undefined;
      const earlierFinding = localFinding ?? measuredFinding ?? configurationReview?.resolutionFinding ?? baselineFinding ?? selectionFinding
        ?? (outcome ? (trial.cursorTrial ? cursorFindings : comparisonFindings)[outcome.result] : undefined);
      const route = trial.contactProject?.project;
      const reached = route?.purpose === 'reach_goal' ? reviewRouteCompletion?.(b, a, r, frames) : undefined;
      const preview = a.levels_completed > b.levels_completed && trial.witnessedPreview?.command === observedCommandKey(c)
        ? trial.witnessedPreview : undefined;
      const previewProof = preview && observeWinningPreviewArrival(preview, b, a, r, n, frames);
      const completion = reached ?? (a.levels_completed > b.levels_completed
        ? observeSharedTrialCompletion(b, c, r, frames) ?? (trial.phase === 'verifyMarkedCursor' ? observeMatchedReceivers(r, frames) : undefined)
          ?? reviewPreparedContact(trial, b, a, c, r, n, frames, m.previewLearning?.terminal ?? [])
          ?? (preview && previewProof ? { resolutionCompletion: previewProof,
            reviewEvidence: `The animation shows the tracked piece move onto the indicated position at ${previewPosition(preview.indicated)}.` } : undefined)
        : undefined);
      const relationReturn = !completion && trial.localCapacity ? observeSharedTrialReturn(b, a, c, r, n) : undefined;
      const frontierReturn = b.state === a.state && b.level_epoch === a.level_epoch
        ? contactReturn(trial.contactProject, contactOutcome ?? outcome?.result) : undefined;
      const transfer = frontierReturn ? trial.contactProject : undefined;
      const relayVerdict = contactOutcome === 'parked_subject_transferred' ? 'supported'
        : contactOutcome === 'relay_deposit_observed' || contactOutcome === 'relay_prediction_refuted' ? 'undecided' : undefined;
      const sameInputs = trial.frontier && b.available_action_refs.length === a.available_action_refs.length
        && b.available_action_refs.every(input => a.available_action_refs.includes(input));
      const stationaryFinding = sameInputs && b.frame_hash === a.frame_hash && b.state === a.state
        && b.level_epoch === a.level_epoch ? { verdict: 'undecided' as const,
          observed: `The before and after boards match in the settled images. The same ${a.available_action_refs.length} commands are available. The settled return leaves the effect of this input open.` }
        : undefined;
      const finding = earlierFinding ?? (transfer?.relay && relayVerdict && frontierReturn
        ? { verdict: relayVerdict, observed: frontierReturn } : stationaryFinding);
      const { passenger, placed, to } = transfer?.step ?? {};
      const contactImage = transfer && passenger && placed !== undefined && to !== undefined
        ? observedTrackedRegions(frames ?? [], n, [
          { label: 'Expected position of the controlled piece', box: contactCellBox(transfer, to) },
          { label: 'Starting position of the other piece', box: contactCellBox(transfer, passenger.source) },
          { label: 'Projected position of the other piece', box: contactCellBox(transfer, placed) },
        ]) : undefined;
      const fallbackReturn = relationReturn ?? localFinding?.observed ?? measuredFinding?.observed
        ?? baselineFinding?.observed ?? selectionFinding?.observed ?? frontierReturn;
      const previewReaction = !completion && !configurationReview && !fallbackReturn && preview && observeWinningPreviewReaction(preview, b, a, r, n, frames);
      const previewChange = previewReaction && [
        `${previewReaction.pixels} ${previewReaction.pixels === 1 ? 'pixel' : 'pixels'} of the piece’s starting silhouette changed in the animation.`,
        previewReaction.peers === 1 ? 'One other tracked shape is still visible at its earlier position.'
          : previewReaction.peers > 1 ? `${previewReaction.peers} other tracked shapes remain visible at their earlier positions.` : '',
        previewReaction.markerPreserved ? 'The indicated marker keeps its appearance.' : '',
      ].filter(Boolean).join(' ');
      const previewReturn = preview && `SIC projected that the piece at ${previewPosition(preview.from)} would reach the marker at ${previewPosition(preview.indicated)}.${previewChange ? ` ${previewChange}` : ''} The board transition leaves that arrival unverified.`;
      const interrupted = interruptedWalks.get(p);
      const walkChange = interrupted?.ref === a.observation_ref ? interrupted : undefined;
      if (walkChange) m.lastWalkInterruption = walkChange.ref;
      const mechanism = outcome?.mechanism;
      if (measuredFinding?.verdict === 'refuted' && mechanism?.premise
        && (mechanism.stage === 'move' || mechanism.stage === 'write') && mechanism.actual.actor && mechanism.actual.site) {
        const { p: actor, c: part } = mechanism.trial.plan;
        const observed = `The previous return put the controlled piece at ${previewPosition(mechanism.actual.actor)} and the part at ${previewPosition(mechanism.actual.site)}.`;
        m.lastMechanismRefutation = { observationRef: a.observation_ref, actor, part, observed };
      }
      const walkingImage = walkChange && observedTrackedRegions(frames, n, walkChange.focus);
      const selectionImage = selectionFinding && outcome?.cursorFocus && observedTrackedRegions(frames ?? [], n, outcome.cursorFocus);
      const baselineImage = unchangedBaseline && n[0]?.length
        ? observedTrackedRegions(frames ?? [], n, [{ label: 'Settled board', box: [0, 0, n[0].length - 1, n.length - 1] }])
        : undefined;
      const frontierImage = trial.frontier && a.level_epoch === b.level_epoch && a.state === b.state && n[0]?.length
        ? observedTrackedRegions(frames ?? [], n, [{ label: 'Board used to compare the tested control', box: [0, 0, n[0].length - 1, n.length - 1] }])
        : undefined;
      // A measured arrival and an unconfirmed object displacement can
      // coexist. Keep that split separate from a score without a visible hit.
      const observedContact = contactOutcome === 'contact_effect_refuted' && transfer?.project.purpose === 'test_contact'
        && !transfer.relay && !transfer.step.passenger && !transfer.step.boundary && transfer.step.placed !== undefined
        && a.levels_completed === b.levels_completed && transfer.step.op === c.action_ref
        ? { schema:'sic.contact-arrival.v1', beforeRef:b.observation_ref, afterRef:a.observation_ref,
            width:transfer.width, actor:transfer.step.to, projected:transfer.step.placed, role:transfer.step.role }
        : trial.terminalContact && a.levels_completed === b.levels_completed + 1 && a.level_epoch === b.level_epoch
          && completion?.resolutionCompletion?.frameIndex === null && trial.terminalContact.op === c.action_ref
          ? { schema:'sic.contact-unseen.v1', beforeRef:b.observation_ref, afterRef:a.observation_ref,
              site:trial.terminalContact.site, from:trial.terminalContact.from, goal:trial.terminalContact.goal }
          : undefined;
      const measuredPreview = outcome?.witnessedPreview;
      const outline = measuredPreview?.status === 'realized' && returnedOutline(measuredPreview.forecast, r, n);
      const previewObservation = measuredPreview && measuredPreview.status !== 'inapplicable'
        && measuredPreview.forecast.before === b.observation_ref && b.level_epoch === a.level_epoch
        && b.state === a.state && b.levels_completed === a.levels_completed ? {
          schema: 'sic.preview-return.v1', beforeRef: b.observation_ref, afterRef: a.observation_ref,
          from: measuredPreview.forecast.from, indicated: measuredPreview.forecast.indicated,
          actual: measuredPreview.actual, status: measuredPreview.status, peers: measuredPreview.forecast.peers.length,
          ...(measuredPreview.counts ? { counts: measuredPreview.counts } : {}),
          ...(outline ? { outline } : {}),
        } : undefined;
      const returnImage = unresolvedPreview?.resolutionAnimation ?? (!completion && !configurationReview && measuredFinding
        ? showPreparedControlReturn(outcome?.transport, a, n, frames)
          ?? showMechanismComparison(outcome?.mechanism, a, n, frames)
          ?? (outcome?.mobilityProbe && showMobilityReturn(outcome.mobilityProbe, b, a, r, n, frames))
          ?? (outcome?.witnessedPreview && showRefutedPreview(outcome.witnessedPreview, b, a, n, frames)) : undefined)
        ?? selectionImage ?? baselineImage ?? walkingImage ?? contactImage ?? frontierImage;
      return {
        ...(completion ? { ...completion, reviewEvidence: completion.reviewEvidence
          + (reached && route && route.steps.length > 1 ? ' The remaining projected steps were still pending.' : '') }
          : configurationReview ?? (fallbackReturn || previewReturn
            ? { ...(previewReaction ? { resolutionCompletion: previewReaction.resolutionCompletion } : {}),
              reviewEvidence: fallbackReturn ?? previewReturn } : {})),
        ...(finding ? { resolutionFinding: finding } : {}),
        ...(previewObservation || observedContact ? { resolutionObservation: previewObservation ?? observedContact }
          : trial.phase === 'control' && outcome?.result === 'differential' && finding?.verdict === 'supported' ? {
            resolutionObservation: { schema: 'sic.preparation-contrast.v1', beforeRef: b.observation_ref, afterRef: a.observation_ref,
              preparation: trial.a, probe: trial.b, outcome: outcome.result },
          } : {}),
        ...(returnImage ? { resolutionAnimation: returnImage } : {}),
        events: [
          ...(outcome ? [{ kind: 'sic_preparation_outcome', epoch: b.level_epoch, ...outcome }] : []),
          ...(proof?.ref === a.observation_ref && proof.repair ? [{kind:'sic_control_mobility_lost',
            before:proof.previous, after:proof.ref, excludedPush:proof.edge, configurations:proof.configurations,
            priorPushes:proof.repair.priorPushes, remainingPushes:proof.repair.remainingPushes,
            alternativeLength:proof.repair.project.steps.length, restoreFrame:proof.repair.frame}] : []),
        ],
      };
    },
    requestedStopReason(o) {
      const proof = m.contactFrontier?.deadlock;
      if (!proof || proof.ref !== o.observation_ref) return null;
      return m.contactFrontier?.recoveredEdges?.includes(proof.edge)
        ? 'sic_transport_deadlock_already_recovered'
        : sicObservedTransportDeadlock;
    },
    requestedStopRationale(o, reason) {
      const proof = m.contactFrontier?.deadlock;
      if (reason !== sicObservedTransportDeadlock || !proof || proof.ref !== o.observation_ref) return;
      return choiceRationale('recovery.source_transport_deadlock', reasonSentences(
        reasonAction('have', { subject: reasonNoun('search', { of: reasonCount('arrangement', proof.configurations) }), object: reasonCount('route', 0) }),
        reasonAction('support', { subject: reasonNoun('arrangement', { modifier: 'earlier' }),
          object: reasonNoun('route', { modifier: 'projected' }), tense: 'past' })),
        { configurations: proof.configurations, edge: proof.edge, previous: proof.previous,
          repair: proof.repair ? { commands: proof.repair.project.steps.length, priorPushes: proof.repair.priorPushes,
            remainingPushes: proof.repair.remainingPushes } : null }, [proof.ref, proof.previous]);
    },
    stateAfterLevelReset(o, _rows, entry) {
      if (!m.contactFrontier?.deadlock || !entry) return;
      const proof = workingMemory().contactFrontier!.deadlock!;
      const edges = [...new Set([...(m.contactFrontier?.recoveredEdges ?? []), proof.edge])];
      const restored = structuredClone(entry) as typeof m;
      restored.transportRetry = { epoch: o.level_epoch, edges, ...(proof.repair ? {repair:proof.repair} : {}) };
      if (restored.epoch === o.level_epoch) {
        const frontier = restored.contactFrontier ??= newContactMemory();
        frontier.recoveredEdges = edges;
        if (proof.repair) frontier.repair = proof.repair;
      }
      return restored;
    },
    state: workingMemory,
    restore(value) {
      restoreCopiedMemory(structuredClone(value as typeof m));
    },
    nativeState: () => borrowed ? m : checkpoint = retainNativeJson(m, checkpoint),
    restoreNative(value) {
      // Only authoritative hydrated JSON may remain shared between restores.
      // Materialize a detached copy before planning, acquisition or public state access.
      const memory = value as typeof m;
      if (isHydratedNativeJson(memory) && memory.delayed != null && memory.frontier != null
        && memory.projection != null && memory.space != null && memory.equations != null) {
        m = memory;
        borrowed = true;
      } else restoreCopiedMemory(copyNativeValue(memory));
    },
  };
}
