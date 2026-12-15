import { createHash } from 'node:crypto';
// One reader for both the game comparison and the ordinary chronological run.
// It sees already-issued tickets and public frames. It cannot drive the backend.
import {
  bindContinuityPlan,
  collectContinuityReturn,
  observeOrientedContinuity,
  orientedContinuityEvidence,
  captureQueuedControl,
  completeQueuedControl,
} from './sic-continuity-evidence.mjs';
import {
  captureOpeningControl,
  measureOpeningReturn,
  completeOpeningControl,
  openingOwner,
} from './sic-route-opening-continuity.mjs';
import {
  capturePopulationControl,
  measurePopulationReturn,
  completePopulationControl,
} from './sic-population-continuity.mjs';
import {
  passageOwners,
  capturePassageContinuity,
  observePassageReturn,
  completePassageContinuity,
} from './sic-passage-continuity.mjs';
import {
  workshopPhaseOwners,
  captureWorkshopPhase,
  observeWorkshopPhaseReturn,
  completeWorkshopPhase,
} from './sic-workshop-phase-continuity.mjs';
import {
  matchingEdgeOwner,
  captureMatchingEdge,
  observeMatchingEdgeReturn,
  completeMatchingEdge,
} from './sic-matching-edge-continuity.mjs';
import {
  publicPanelOwner,
  capturePublicPanel,
  observePublicPanelReturn,
  completePublicPanel,
} from './sic-public-panel-continuity.mjs';
import {
  passengerOwners,
  capturePassengerContinuity,
  observePassengerReturn,
  completePassengerContinuity,
} from './sic-passenger-continuity.mjs';
import {
  crossingOwners,
  captureCrossingContinuity,
  observeCrossingContinuityReturn,
  completeCrossingContinuity,
} from './sic-crossing-continuity.mjs';
import {
  supportSelectionOwner,
  captureSupportSelection,
  observeSupportSelectionReturn,
  completeSupportSelection,
} from './sic-support-selection-continuity.mjs';
import {
  carrierPreparationOwner,
  captureCarrierPreparation,
  observeCarrierPreparationReturn,
  completeCarrierPreparation,
} from './sic-carrier-preparation-continuity.mjs';
import {
  surfaceOwners,
  captureSurfaceContinuity,
  observeSurfaceReturn,
  completeSurfaceContinuity,
} from './sic-surface-continuity.mjs';
import {
  gridOwner,
  captureGridContinuity,
  observeGridReturn,
  completeGridContinuity,
} from './sic-grid-continuity.mjs';
const queuedOwners = new Set(['sic_queued_placement', 'sic_place_after_observed_queue_controls']);
const populationOwners = new Set(['sic_verify_reference_placement', 'sic_learn_reference_placement']);

export function continuityRecorder({ orientedScene, populationScene, retain = false, keepFrames = false }) {
  const executedTickets = [],
    records = [],
    steps = [],
    frames = [];
  let continuityOwners, runtime;
  let pendingTicket,
    pendingPlan,
    dispatchedActorPlan,
    dispatchedOriented,
    dispatchedQueued,
    dispatchedOpening,
    dispatchedPopulation,
    dispatchedPassage,
    dispatchedWorkshop,
    dispatchedEdge,
    dispatchedPanel,
    dispatchedPassenger,
    dispatchedCrossing,
    dispatchedSupportSelection,
    dispatchedCarrier,
    dispatchedSurface;
  let dispatchedGrid;
  let dispatchedPressure;
  let awaiting;
  const observe = (operation, result, backend, resets) => {
    if (backend && backend !== runtime) {
      runtime = backend;
      continuityOwners = new Map(backend.families.map((f) => [f.id, f]));
    }
    if (operation.type === 'advance') {
      if (!pendingTicket || operation.ticketId !== pendingTicket.id)
        throw Error('Continuity ticket mismatch');
      const { level, decisionRevision, actionIndex, actionRef } = pendingTicket;
      const returned = collectContinuityReturn(pendingTicket, pendingPlan, result.snapshot.trace);
      const queued =
        dispatchedQueued !== undefined
          ? completeQueuedControl(
              dispatchedQueued,
              () => continuityOwners?.get(pendingPlan?.family)?.state()?.state ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const opening =
        dispatchedOpening !== undefined
          ? completeOpeningControl(
              dispatchedOpening,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
            )
          : undefined;
      const population =
        dispatchedPopulation !== undefined
          ? completePopulationControl(
              dispatchedPopulation,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
            )
          : undefined;
      const passage =
        dispatchedPassage !== undefined
          ? completePassageContinuity(
              dispatchedPassage,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const workshop =
        dispatchedWorkshop !== undefined
          ? completeWorkshopPhase(
              dispatchedWorkshop,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const edge =
        dispatchedEdge !== undefined
          ? completeMatchingEdge(
              dispatchedEdge,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const panel =
        dispatchedPanel !== undefined
          ? completePublicPanel(
              dispatchedPanel,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const passenger =
        dispatchedPassenger !== undefined
          ? completePassengerContinuity(
              dispatchedPassenger,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
            )
          : undefined;
      const crossing =
        dispatchedCrossing !== undefined
          ? completeCrossingContinuity(
              dispatchedCrossing,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const supportSelection =
        dispatchedSupportSelection !== undefined
          ? completeSupportSelection(
              dispatchedSupportSelection,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const carrierPreparation =
        dispatchedCarrier !== undefined
          ? completeCarrierPreparation(
              dispatchedCarrier,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const surface =
        dispatchedSurface !== undefined
          ? completeSurfaceContinuity(
              dispatchedSurface,
              () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null,
              returned,
              result.snapshot.levelsCompleted,
            )
          : undefined;
      const grid =
        dispatchedGrid !== undefined
          ? completeGridContinuity(
              dispatchedGrid,
              () => continuityOwners?.get(gridOwner)?.state() ?? null,
              returned,
            )
          : undefined;
      executedTickets.push({
        level,
        decisionRevision,
        actionIndex,
        action: actionRef,
        ...(actionRef === 'ACTION6' ? { data: pendingTicket.data } : {}),
        resets,
        ...returned,
        ...(dispatchedActorPlan ? { actorPlan: dispatchedActorPlan } : {}),
        ...(dispatchedOriented !== undefined ? { oriented: dispatchedOriented } : {}),
        ...(queued !== undefined ? { queued } : {}),
        ...(opening !== undefined ? { opening } : {}),
        ...(population !== undefined ? { population } : {}),
        ...(passage !== undefined ? { passage } : {}),
        ...(workshop !== undefined ? { workshop } : {}),
        ...(edge !== undefined ? { edge } : {}),
        ...(panel !== undefined ? { panel } : {}),
        ...(passenger !== undefined ? { passenger } : {}),
        ...(crossing !== undefined ? { crossing } : {}),
        ...(supportSelection !== undefined ? { supportSelection } : {}),
        ...(carrierPreparation !== undefined ? { carrierPreparation } : {}),
        ...(surface !== undefined ? { surface } : {}),
        ...(grid !== undefined ? { grid } : {}),
        ...(dispatchedPressure ? { pressure: dispatchedPressure } : {}),
      });
      if (retain) {
        if (!awaiting) throw Error('No measured command for the acknowledged ticket');
        records.push({ ...awaiting, actual: returned });
        awaiting = undefined;
      }
      dispatchedActorPlan = undefined;
      dispatchedOriented = undefined;
      dispatchedQueued = undefined;
      dispatchedOpening = undefined;
      dispatchedPopulation = undefined;
      dispatchedPassage = undefined;
      dispatchedWorkshop = undefined;
      dispatchedEdge = undefined;
      dispatchedPanel = undefined;
      dispatchedPassenger = undefined;
      dispatchedCrossing = undefined;
      dispatchedSupportSelection = undefined;
      dispatchedCarrier = undefined;
      dispatchedSurface = undefined;
      dispatchedGrid = undefined;
      dispatchedPressure = undefined;
    }
    pendingTicket = result.ticket;
    pendingPlan = bindContinuityPlan(pendingTicket, result.snapshot.trace, pendingPlan);
  };
  const before = async (previous, { proposal, trace }, action) => {
    const plan = trace.findLast((event) => event.kind === 'sic_native_plan');
    if (retain) {
      const t = pendingTicket;
      if (
        !t ||
        awaiting ||
        !plan ||
        pendingPlan?.id !== plan.id ||
        t.actionRef !== 'ACTION' + action.id ||
        proposal?.actions?.[t.actionIndex]?.action_ref !== t.actionRef ||
        (action.id === 6 && (action.data.x !== t.data.x || action.data.y !== t.data.y))
      ) {
        throw Error('No unique native ticket for this input');
      }
      awaiting = {
        ref: t.observationRef,
        decisionRevision: t.decisionRevision,
        index: t.actionIndex,
        actionRef: t.actionRef,
        digest: t.nativeExecutionDigest,
        level: previous.level,
        family: plan.family,
        origin: proposal.binding?.observation_ref,
        length: proposal.actions.length,
        data: t.data ?? {},
        order: records.length + 1,
      };
      if (keepFrames) frames.push(previous.frame);
    }
    const orientedProposal = [
      'sic_oriented_delivery',
      'sic_verify_oriented_delivery',
      'sic_learn_oriented_delivery',
    ].includes(pendingPlan?.family)
      ? proposal
      : null;
    const ownBefore = orientedProposal
      ? observeOrientedContinuity(previous.frame, orientedProposal, orientedScene)
      : null;
    if (queuedOwners.has(pendingPlan?.family))
      dispatchedQueued = captureQueuedControl(proposal, pendingTicket);
    if (pendingPlan?.family === openingOwner)
      dispatchedOpening = captureOpeningControl(
        proposal,
        pendingTicket,
        previous.frame,
        () => continuityOwners?.get(pendingPlan.family)?.state() ?? null,
      );
    const populationProposal = populationOwners.has(pendingPlan?.family) ? proposal : null;
    if (populationProposal)
      dispatchedPopulation = capturePopulationControl(
        populationProposal,
        pendingTicket,
        previous.frame,
        populationScene,
      );
    if (passageOwners.has(pendingPlan?.family))
      dispatchedPassage = capturePassageContinuity(proposal, pendingTicket, previous.frame);
    if (passengerOwners.has(pendingPlan?.family))
      dispatchedPassenger = await capturePassengerContinuity(proposal, pendingTicket, previous.frame);
    if (crossingOwners.has(pendingPlan?.family))
      dispatchedCrossing = captureCrossingContinuity(proposal, pendingTicket, previous.frame);
    if (pendingPlan?.family === supportSelectionOwner)
      dispatchedSupportSelection = captureSupportSelection(
        proposal,
        pendingTicket,
        previous.frame,
        () => continuityOwners?.get(pendingPlan.family)?.state() ?? null,
      );
    if (pendingPlan?.family === carrierPreparationOwner)
      dispatchedCarrier = captureCarrierPreparation(proposal, pendingTicket, previous.frame);
    if (workshopPhaseOwners.has(pendingPlan?.family))
      dispatchedWorkshop = captureWorkshopPhase(proposal, pendingTicket, previous.frame);
    if (pendingPlan?.family === matchingEdgeOwner)
      dispatchedEdge = captureMatchingEdge(
        proposal,
        pendingTicket,
        previous.frame,
        () => continuityOwners?.get(pendingPlan.family)?.state() ?? null,
      );
    if (pendingPlan?.family === publicPanelOwner)
      dispatchedPanel = capturePublicPanel(
        proposal,
        pendingTicket,
        previous.frame,
        () => continuityOwners?.get(pendingPlan.family)?.state() ?? null,
      );
    if (surfaceOwners.has(pendingPlan?.family))
      dispatchedSurface = captureSurfaceContinuity(
        proposal,
        pendingTicket,
        previous.frame,
        () => continuityOwners?.get(pendingPlan.family)?.state() ?? null,
      );
    if (pendingPlan?.family === gridOwner)
      dispatchedGrid = captureGridContinuity(proposal, pendingTicket, previous.frame);
    if (pendingPlan?.family === 'sic_test_opening_sprite_contact') {
      const pressure = proposal?.discoveryFollowUp?.choice?.pressure;
      if (pressure)
        dispatchedPressure = {
          kind: pressure.kind,
          role: pressure.role,
          roleRefs: pressure.roleRefs,
          plates: pressure.plates.length,
          ...(pressure.information ? { information: pressure.information } : {}),
        };
    }
    if (plan?.family === 'sic_observed_actor_composition') {
      const proposal = proposal;
      const access = proposal?.offer?.access,
        experiment = proposal?.offer?.experiment;
      const transition = proposal?.steps?.[pendingTicket?.actionIndex]?.experimentStep;
      dispatchedActorPlan = {
        strategy: plan.strategy,
        ...(proposal?.steps?.[pendingTicket?.actionIndex]?.coherences
          ? {
              coherences: proposal.steps[pendingTicket.actionIndex].coherences,
              applications: proposal.steps[pendingTicket.actionIndex].applications,
            }
          : {}),
        subjects: plan.need?.subjects ?? [],
        evidence: plan.need?.evidence ?? [],
        ...(experiment
          ? {
              experiment: {
                id: experiment.id,
                goal: experiment.goal.kind,
                holder: experiment.goal.holder,
                projected: transition?.projected?.length ?? 0,
                subjectsBefore: transition?.before.subjects?.length,
                subjectsAfter: transition?.after.subjects?.length,
                controlHeld:
                  experiment.goal.kind === 'gain_access' &&
                  !!transition &&
                  (transition.after.loads.includes(experiment.goal.expected) ||
                    transition.after.reflectors.includes(experiment.goal.expected)),
                ...(experiment.goal.kind === 'gain_access' && transition
                  ? {
                      reflectorHoldsAlone:
                        transition.after.reflectors.includes(experiment.goal.expected) &&
                        !transition.after.actors.includes(experiment.goal.expected),
                    }
                  : {}),
                transferred: experiment.transferred,
              },
            }
          : {}),
        ...(access
          ? {
              access: {
                region: access.region,
                evidence: access.evidence,
                footing: access.footing,
                landing: access.landing,
              },
            }
          : {}),
      };
    }
    return async (board) => {
      if (retain && !keepFrames) steps.push(measurePublicStep(previous, board, action, plan));
      if (orientedProposal)
        dispatchedOriented = orientedContinuityEvidence(
          ownBefore,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? observeOrientedContinuity(board.frame, orientedProposal, orientedScene)
            : null,
        );
      if (dispatchedOpening !== undefined)
        dispatchedOpening = measureOpeningReturn(dispatchedOpening, board.frame, board.levelsCompleted);
      if (populationProposal)
        dispatchedPopulation = measurePopulationReturn(
          dispatchedPopulation,
          board.frame,
          populationProposal,
          populationScene,
          board.levelsCompleted,
        );
      if (dispatchedPassage !== undefined)
        dispatchedPassage = observePassageReturn(
          dispatchedPassage,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedPassenger !== undefined)
        dispatchedPassenger = await observePassengerReturn(
          dispatchedPassenger,
          board.frame,
          board.levelsCompleted,
        );
      if (dispatchedCrossing !== undefined)
        dispatchedCrossing = observeCrossingContinuityReturn(
          dispatchedCrossing,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedSupportSelection !== undefined)
        dispatchedSupportSelection = observeSupportSelectionReturn(
          dispatchedSupportSelection,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedCarrier !== undefined)
        dispatchedCarrier = observeCarrierPreparationReturn(
          dispatchedCarrier,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedWorkshop !== undefined)
        dispatchedWorkshop = observeWorkshopPhaseReturn(
          dispatchedWorkshop,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedEdge !== undefined)
        dispatchedEdge = observeMatchingEdgeReturn(
          dispatchedEdge,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedPanel !== undefined)
        dispatchedPanel = observePublicPanelReturn(
          dispatchedPanel,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedSurface !== undefined)
        dispatchedSurface = observeSurfaceReturn(
          dispatchedSurface,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
            ? board.frame
            : null,
        );
      if (dispatchedGrid !== undefined)
        dispatchedGrid = observeGridReturn(dispatchedGrid, board.frame, board.levelsCompleted);
    };
  };
  return { observe, before, executedTickets, records, frames, steps };
}

const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function clickPatch(frame, data) {
  if (!data || !Number.isInteger(data.x)) return null;
  const patch = [];
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      patch.push(frame[data.y + dy]?.[data.x + dx] ?? -1);
    }
  return hash(patch).slice(0, 12);
}
function changeSummary(before, after, click) {
  let pixels = 0,
    near = 0,
    left = Infinity,
    right = -1,
    top = Infinity,
    bottom = -1;
  for (let y = 0; y < before.length; y++)
    for (let x = 0; x < before[y].length; x++) {
      if (before[y][x] === after[y]?.[x]) continue;
      pixels++;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      if (click && Math.max(Math.abs(x - click.x), Math.abs(y - click.y)) <= 4) near++;
    }
  return { pixels, near, width: pixels ? right - left + 1 : 0, height: pixels ? bottom - top + 1 : 0 };
}

export function measurePublicStep(previous, board, action, plan) {
  return {
    a: action.id,
    data: action.data,
    family: plan?.family,
    from: hash(previous.frame).slice(0, 16),
    to: hash(board.frame).slice(0, 16),
    patch: clickPatch(previous.frame, action.data),
    ...changeSummary(previous.frame, board.frame, action.data),
  };
}
