import { createHash } from 'node:crypto';
import {publicLesson} from './sic-study-public-lesson.mjs';
import { sourceBackend } from './sic-study-source-games.mjs';
import { sourceInterface } from './sic-study-source-interface.mjs';
import { fromSourceFork } from './sic-study-source-fork.mjs';
import { bindContinuityPlan, collectContinuityReturn, observeOrientedContinuity, orientedContinuityEvidence,
  captureQueuedControl, completeQueuedControl } from './sic-continuity-evidence.mjs';
import { captureOpeningControl, measureOpeningReturn, completeOpeningControl, openingOwner } from './sic-route-opening-continuity.mjs';
import { capturePopulationControl, measurePopulationReturn, completePopulationControl } from './sic-population-continuity.mjs';
import { passageOwners, capturePassageContinuity, observePassageReturn, completePassageContinuity } from './sic-passage-continuity.mjs';
import { workshopPhaseOwners, captureWorkshopPhase, observeWorkshopPhaseReturn, completeWorkshopPhase } from './sic-workshop-phase-continuity.mjs';
import { matchingEdgeOwner, captureMatchingEdge, observeMatchingEdgeReturn, completeMatchingEdge } from './sic-matching-edge-continuity.mjs';
import { publicPanelOwner, capturePublicPanel, observePublicPanelReturn, completePublicPanel } from './sic-public-panel-continuity.mjs';
import { passengerOwners, capturePassengerContinuity, observePassengerReturn, completePassengerContinuity } from './sic-passenger-continuity.mjs';
import { crossingOwners, captureCrossingContinuity, observeCrossingContinuityReturn, completeCrossingContinuity } from './sic-crossing-continuity.mjs';
import { supportSelectionOwner, captureSupportSelection, observeSupportSelectionReturn, completeSupportSelection } from './sic-support-selection-continuity.mjs';
import { carrierPreparationOwner, captureCarrierPreparation, observeCarrierPreparationReturn, completeCarrierPreparation } from './sic-carrier-preparation-continuity.mjs';
import { surfaceOwners, captureSurfaceContinuity, observeSurfaceReturn, completeSurfaceContinuity } from './sic-surface-continuity.mjs';
import { gridOwner, captureGridContinuity, observeGridReturn, completeGridContinuity } from './sic-grid-continuity.mjs';
import { appendFile, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Use the same public game backend and assets for both solvers. Each run creates a new agent.
const [solverArg, environmentArg, output, cohort, startArg, finishArg, capArg, shardArg = '0/1'] =
  process.argv.slice(2);
const solverRoot = resolve(solverArg),
  environment = resolve(environmentArg);
const start = Number(startArg),
  finish = Number(finishArg),
  cap = Number(capArg);
const source = cohort === 'source' || cohort.startsWith('source:');
const load = (root, file) => import(pathToFileURL(join(root, file)).href);
const { BrowserV6Agent } = await load(solverRoot, 'src/runtime/v6-agent.ts');
const { V6AgentService } = await load(solverRoot, 'src/runtime/v6-agent-service.ts');
const { createNativeV6Runtime } = await load(solverRoot, 'src/logos-engine/v6-native-runtime.ts');
const { defaultRecoveryPack } = await load(solverRoot, 'src/sic/active-recovery.ts');
const solver = process.env.SIC_STUDY_SOLVER ?? 'sic';
if (!['sic', 'sic-fallback'].includes(solver)) throw Error('SIC_STUDY_SOLVER must be sic or sic-fallback');
const packPath = process.env.SIC_STUDY_RECOVERY_PACK;
const packRevision = packPath ? (await load(solverRoot,'src/sic/recovery-pack.ts')).readRecoveryRevision(
  JSON.parse(await readFile(packPath,'utf8'))) : null;
if (packRevision && packRevision.configuration.solver !== solver) throw Error('Pack and study solver do not match');
const declarationsRoot = join(
  environment,
  'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6'
);
const declaration = async (path) => JSON.parse(await readFile(join(declarationsRoot, path), 'utf8'));
const declarations = {
  common: await declaration('laya_proto/common_frontier_policy.drm.json'),
  strategy: await declaration('morphology_policy/strategy.drm'),
};
const motion = source ? null : await load(solverRoot, 'src/sic/observed-translation.ts');
const orientedScene = process.env.SIC_STUDY_CONTINUITY === '1'
  ? (await load(solverRoot, 'src/logos-engine/v6-oriented-coupling.ts')).orientedCouplingScene : null;
const populationScene = process.env.SIC_STUDY_CONTINUITY === '1'
  ? (await load(solverRoot, 'src/logos-engine/v6-reference-population-observation.ts')).measureReferencePopulation : null;
const queuedOwners = new Set(['sic_queued_placement', 'sic_place_after_observed_queue_controls']);
const populationOwners = new Set(['sic_verify_reference_placement', 'sic_learn_reference_placement']);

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
async function run(code, games) {
  const prefixFile = process.env.SIC_STUDY_PUBLIC_PREFIX;
  if (prefixFile && !source) throw Error('Archived entry programs are only admitted for source studies');
  let board = await games.dispatch({ type: 'load', code, level: prefixFile ? 1 : start });
  let entryActions = 0;
  if (prefixFile) {
    const programs = JSON.parse(await readFile(prefixFile, 'utf8'));
    for (let level = 1; level < start; level++) {
      const word = level === 1
        ? programs.niveau_1[code]?.suite_gagnante
        : programs.niveaux_supérieurs.find(row => row.code === code && row.l === level)?.seq;
      if (board.level !== level || !word) throw Error('Missing verified prefix for ' + code + '/' + level);
      for (const command of word) {
        const [op, coordinates] = command.split('@');
        const [x, y] = coordinates ? coordinates.split(',').map(Number) : [];
        board = await games.dispatch({
          type: 'action', actionId: Number(op), ...(coordinates ? { data: { x, y } } : {})
        });
        entryActions++;
      }
    }
  } else if (board.level !== start && board.canSelectLevel)
    board = await games.dispatch({ type: 'selectLevel', level: start });
  if (board.level !== start) throw Error('Backend did not start at requested level: ' + board.level);
  const lesson=process.env.SIC_STUDY_OBSERVED_LESSON?await publicLesson(games,code,start,process.env.SIC_STUDY_OBSERVED_LESSON,solverRoot):null;
  if(lesson)board=lesson.board;
  const initialCompleted = board.levelsCompleted,
    initial = hash(board.frame);
  // A fresh V6 campaign starts at ordinal one. In the isolated test only,
  // translate the campaign counters while retaining the real engine observation.
  const observation = () =>
    start === 1
      ? board
      : {
          ...board,
          // A direct-entry engine may display an earlier unfinished level after a win.
          // The native test campaign has still advanced one ordinal on that scored action.
          level: finish === start && board.levelsCompleted > initialCompleted
            ? 2
            : board.level - start + 1,
          levelCount: board.levelCount - start + 1,
          levelsCompleted: board.levelsCompleted - initialCompleted,
        };
  const cursorAudit = process.env.SIC_STUDY_CURSOR_OFFERS ? [] : null;
  const boundaryAudit = process.env.SIC_STUDY_BOUNDARY_LAWS ? [] : null;
  let continuityOwners;
  const service = new V6AgentService(async(recovery) => {
    const backend=await createNativeV6Runtime(declarations,{recovery});
    if (process.env.SIC_STUDY_CONTINUITY === '1') continuityOwners = new Map(backend.families
      .filter(family => queuedOwners.has(family.id) || populationOwners.has(family.id)
        || passageOwners.has(family.id) || workshopPhaseOwners.has(family.id) || family.id === openingOwner
        || family.id === matchingEdgeOwner || family.id === publicPanelOwner || passengerOwners.has(family.id) || crossingOwners.has(family.id)
        || family.id === supportSelectionOwner || family.id === carrierPreparationOwner || surfaceOwners.has(family.id)
        || family.id === gridOwner)
      .map(family => [family.id, family]));
    if (cursorAudit || boundaryAudit) {
      const family = backend.families.find(f => f.id === 'sic_test_prepared_effects');
      const original = family.proposeInGroup.bind(family);
      family.proposeInGroup = async (...args) => {
        const proposal = await original(...args);
        const trial = proposal?.cursorSelectionForecast ?? proposal?.experiment?.cursorTrial;
        cursorAudit?.push({decision:issued+1, group:args[0], offered:trial?.stage??null});
        const epoch=args[1].level_epoch;
        if(boundaryAudit && epoch>1 && !boundaryAudit.some(b=>b.epoch===epoch)){
          const memory=family.state();
          const laws=(memory.localCapacity?.laws??[]).map(law=>({actions:[law.a,law.b,law.c],
            trainedEpoch:Number(law.ref.match(/:epoch:(\d+):/)?.[1]??0),signature:hash(law.key),
            matchedInTraining:law.matchedInTraining}));
          boundaryAudit.push({epoch,decision:issued+1,laws,terminalContacts:memory.previewLearning?.terminal?.length??0,
            previewBindings:Object.keys(memory.previewLearning?.bindings??{}).length,
            situatedPreparations:memory.previewLearning?.inheritedPreparations?.length??0,
            producedCues:Object.values(memory.previewLearning?.bindings??{}).filter(binding=>binding.producer).length});
        }
        return proposal;
      };
    }
    return lesson?lesson.wrap(backend):backend;
  });
  // Count only commands acknowledged by the native service after dispatch.
  const executedTickets = process.env.SIC_STUDY_CONTINUITY === '1' ? [] : null;
  let pendingTicket, pendingPlan, dispatchedActorPlan, dispatchedOriented, dispatchedQueued, dispatchedOpening, dispatchedPopulation, dispatchedPassage, dispatchedWorkshop, dispatchedEdge, dispatchedPanel, dispatchedPassenger, dispatchedCrossing, dispatchedSupportSelection, dispatchedCarrier, dispatchedSurface;
  let dispatchedGrid;
  let dispatchedPressure;
  const transport = { async request(operation) {
    const result = await service.handle(operation);
    if (executedTickets) {
      if (operation.type === 'advance') {
        if (!pendingTicket || operation.ticketId !== pendingTicket.id) throw Error('Continuity ticket mismatch');
        const {level,decisionRevision,actionIndex,actionRef} = pendingTicket;
        const returned = collectContinuityReturn(pendingTicket, pendingPlan, result.snapshot.trace);
        const queued = dispatchedQueued !== undefined ? completeQueuedControl(dispatchedQueued,
          () => continuityOwners?.get(pendingPlan?.family)?.state()?.state ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const opening = dispatchedOpening !== undefined ? completeOpeningControl(dispatchedOpening,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned) : undefined;
        const population = dispatchedPopulation !== undefined ? completePopulationControl(dispatchedPopulation,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned) : undefined;
        const passage = dispatchedPassage !== undefined ? completePassageContinuity(dispatchedPassage,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const workshop = dispatchedWorkshop !== undefined ? completeWorkshopPhase(dispatchedWorkshop,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const edge = dispatchedEdge !== undefined ? completeMatchingEdge(dispatchedEdge,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const panel = dispatchedPanel !== undefined ? completePublicPanel(dispatchedPanel,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const passenger = dispatchedPassenger !== undefined ? completePassengerContinuity(dispatchedPassenger,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned) : undefined;
        const crossing = dispatchedCrossing !== undefined ? completeCrossingContinuity(dispatchedCrossing,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const supportSelection = dispatchedSupportSelection !== undefined ? completeSupportSelection(dispatchedSupportSelection,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const carrierPreparation = dispatchedCarrier !== undefined ? completeCarrierPreparation(dispatchedCarrier,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const surface = dispatchedSurface !== undefined ? completeSurfaceContinuity(dispatchedSurface,
          () => continuityOwners?.get(pendingPlan?.family)?.state() ?? null, returned, result.snapshot.levelsCompleted) : undefined;
        const grid = dispatchedGrid !== undefined ? completeGridContinuity(dispatchedGrid,
          () => continuityOwners?.get(gridOwner)?.state() ?? null, returned) : undefined;
        executedTickets.push({level,decisionRevision,actionIndex,action:actionRef,...(actionRef==='ACTION6'?{data:pendingTicket.data}:{}),resets,
          ...returned,
          ...(dispatchedActorPlan?{actorPlan:dispatchedActorPlan}:{}), ...(dispatchedOriented!==undefined?{oriented:dispatchedOriented}:{}),
          ...(queued !== undefined ? {queued} : {}), ...(opening !== undefined ? {opening} : {}),
          ...(population !== undefined ? {population} : {}), ...(passage !== undefined ? {passage} : {}),
          ...(workshop !== undefined ? {workshop} : {}), ...(edge !== undefined ? {edge} : {}), ...(panel !== undefined ? {panel} : {}), ...(passenger !== undefined ? {passenger} : {}), ...(crossing !== undefined ? {crossing} : {}),
          ...(supportSelection !== undefined ? {supportSelection} : {}), ...(carrierPreparation !== undefined ? {carrierPreparation} : {}),
          ...(surface !== undefined ? {surface} : {}), ...(grid !== undefined ? {grid} : {}),
          ...(dispatchedPressure ? { pressure: dispatchedPressure } : {})});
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
    }
    return result;
  }, reset() {}, dispose() {} };
  const trajectory = createHash('sha256'),
    levels = [],
    steps = [];
  let issued = 0,
    resets = 0,
    sic = 0,
    trials = 0,
    changes = 0,
    newScenes = 0,
    relational = 0;
  const trialActions = {},
    seen = new Set([initial]);
  let levelCoverage;
  const replayCommands = process.env.SIC_STUDY_RECORD_COMMANDS === '1' ? [] : null;
  const preparation = new Map();
  let withdrawal;
  const collectPreparation = (snapshot) => {
    if(!withdrawal){
      const event=snapshot.trace?.find(e=>e.kind==='sic_fallback_primary_withdrawn');
      if(event)withdrawal={family:event.family,observation:event.observation_ref};
    }
    const event = snapshot.trace?.findLast((e) => e.kind === 'sic_preparation_outcome');
    if (event && !preparation.has(event.revision))
      preparation.set(event.revision, { ...event, actionIndex: issued });
  };
  function emptyCoverage() {
    return {
      images: new Set([hash(board.frame)]),
      edges: new Set(),
      actions: new Set(),
      pairs: new Set(),
      previous: null,
      returns: 0,
      replayed: 0,
      translated: 0,
      returnedPositions: 0,
      positions: new Map(),
    };
  }
  function observeCoverage(before, after, action, nextHash) {
    const c = levelCoverage,
      prevHash = hash(before.frame),
      key = JSON.stringify([prevHash, action.id, action.data, nextHash]);
    const changed = prevHash !== nextHash;
    if (changed && c.images.has(nextHash)) c.returns++;
    if (changed && c.edges.has(key)) c.replayed++;
    c.images.add(nextHash);
    c.edges.add(key);
    c.actions.add(action.id);
    if (c.previous !== null) c.pairs.add(c.previous + ',' + action.id);
    c.previous = action.id;
    if (!motion || !changed || after.level !== before.level || before.state !== after.state) return;
    const matches = motion.measureComponentTranslations(before.frame, after.frame, (p) => p.area > 1);
    if (!matches.length) return;
    c.translated++;
    let revisited = false;
    for (const { from, to } of matches) {
      const shape = JSON.stringify([from.color, from.mask]),
        positions = c.positions.get(shape) ?? new Set();
      positions.add(from.bbox.join(','));
      if (positions.has(to.bbox.join(','))) revisited = true;
      positions.add(to.bbox.join(','));
      c.positions.set(shape, positions);
    }
    if (revisited) c.returnedPositions++;
  }
  const agent = new BrowserV6Agent({
    transport,
    targetLevels: finish - start + 1,
    actionsPerLevel: cap,
    parallelWorkers: Number(process.env.SIC_STUDY_WORKERS ?? 4),
    recoveryConfiguration: () => packRevision?.configuration ?? { ...defaultRecoveryPack, solver },
    canDispatch: () => true,
    onState: collectPreparation,
    getObservation: observation,
    resetLevel: async () => {
      resets++;
      board = await games.dispatch({ type: 'reset' });
      return observation();
    },
    dispatch: async (action) => {
      if (board.level > finish || (finish === start && board.levelsCompleted > initialCompleted))
        throw Error('Action after target level');
      const previous = board;
      const plan = agent.snapshot.trace.findLast((event) => event.kind === 'sic_native_plan');
      const orientedProposal = executedTickets && ['sic_oriented_delivery','sic_verify_oriented_delivery','sic_learn_oriented_delivery'].includes(pendingPlan?.family)
        ? agent.snapshot.proposal : null;
      const ownBefore = orientedProposal ? observeOrientedContinuity(previous.frame, orientedProposal, orientedScene) : null;
      if (executedTickets && queuedOwners.has(pendingPlan?.family))
        dispatchedQueued = captureQueuedControl(agent.snapshot.proposal, pendingTicket);
      if (executedTickets && pendingPlan?.family === openingOwner)
        dispatchedOpening = captureOpeningControl(agent.snapshot.proposal, pendingTicket, previous.frame,
          () => continuityOwners?.get(pendingPlan.family)?.state() ?? null);
      const populationProposal = executedTickets && populationOwners.has(pendingPlan?.family) ? agent.snapshot.proposal : null;
      if (populationProposal)
        dispatchedPopulation = capturePopulationControl(populationProposal, pendingTicket, previous.frame, populationScene);
      if (executedTickets && passageOwners.has(pendingPlan?.family))
        dispatchedPassage = capturePassageContinuity(agent.snapshot.proposal, pendingTicket, previous.frame);
      if (executedTickets && passengerOwners.has(pendingPlan?.family))
        dispatchedPassenger = await capturePassengerContinuity(agent.snapshot.proposal, pendingTicket, previous.frame);
      if (executedTickets && crossingOwners.has(pendingPlan?.family))
        dispatchedCrossing = captureCrossingContinuity(agent.snapshot.proposal, pendingTicket, previous.frame);
      if (executedTickets && pendingPlan?.family === supportSelectionOwner)
        dispatchedSupportSelection = captureSupportSelection(agent.snapshot.proposal, pendingTicket, previous.frame,
          () => continuityOwners?.get(pendingPlan.family)?.state() ?? null);
      if (executedTickets && pendingPlan?.family === carrierPreparationOwner)
        dispatchedCarrier = captureCarrierPreparation(agent.snapshot.proposal, pendingTicket, previous.frame);
      if (executedTickets && workshopPhaseOwners.has(pendingPlan?.family))
        dispatchedWorkshop = captureWorkshopPhase(agent.snapshot.proposal, pendingTicket, previous.frame);
      if (executedTickets && pendingPlan?.family === matchingEdgeOwner)
        dispatchedEdge = captureMatchingEdge(agent.snapshot.proposal, pendingTicket, previous.frame,
          () => continuityOwners?.get(pendingPlan.family)?.state() ?? null);
      if (executedTickets && pendingPlan?.family === publicPanelOwner)
        dispatchedPanel = capturePublicPanel(agent.snapshot.proposal, pendingTicket, previous.frame,
          () => continuityOwners?.get(pendingPlan.family)?.state() ?? null);
      if (executedTickets && surfaceOwners.has(pendingPlan?.family))
        dispatchedSurface = captureSurfaceContinuity(agent.snapshot.proposal, pendingTicket, previous.frame,
          () => continuityOwners?.get(pendingPlan.family)?.state() ?? null);
      if (executedTickets && pendingPlan?.family === gridOwner)
        dispatchedGrid = captureGridContinuity(agent.snapshot.proposal, pendingTicket, previous.frame);
      if (executedTickets && pendingPlan?.family === 'sic_test_opening_sprite_contact') {
        const pressure = agent.snapshot.proposal?.discoveryFollowUp?.choice?.pressure;
        if (pressure) dispatchedPressure = { kind: pressure.kind, role: pressure.role, roleRefs: pressure.roleRefs, plates: pressure.plates.length, ...(pressure.information ? {information: pressure.information} : {}) };
      }
      if (executedTickets && plan?.family==='sic_observed_actor_composition') {
        const proposal = agent.snapshot.proposal;
        const access = proposal?.offer?.access, experiment = proposal?.offer?.experiment;
        const transition = proposal?.steps?.[pendingTicket?.actionIndex]?.experimentStep;
        dispatchedActorPlan={strategy:plan.strategy,
          ...(proposal?.steps?.[pendingTicket?.actionIndex]?.coherences ? {coherences:proposal.steps[pendingTicket.actionIndex].coherences,
            applications:proposal.steps[pendingTicket.actionIndex].applications} : {}),
          subjects:plan.need?.subjects??[],evidence:plan.need?.evidence??[],
          ...(experiment ? { experiment: { id: experiment.id, goal: experiment.goal.kind, holder: experiment.goal.holder,
            projected: transition?.projected?.length ?? 0,
            subjectsBefore: transition?.before.subjects?.length, subjectsAfter: transition?.after.subjects?.length,
            controlHeld: experiment.goal.kind === 'gain_access' && !!transition
              && (transition.after.loads.includes(experiment.goal.expected) || transition.after.reflectors.includes(experiment.goal.expected)),
            ...(experiment.goal.kind === 'gain_access' && transition ? {
              reflectorHoldsAlone: transition.after.reflectors.includes(experiment.goal.expected)
                && !transition.after.actors.includes(experiment.goal.expected),
            } : {}),
            transferred: experiment.transferred,
          } } : {}),
          ...(access ? { access: { region: access.region, evidence: access.evidence, footing: access.footing, landing: access.landing } } : {})};
      }
      const frameSeal=plan?.frameForecast?hash(plan.frameForecast):null;
      const terminalContactSeal=plan?.terminalContactForecast?hash(plan.terminalContactForecast):null;
      const localCapacity=plan?.localCapacityForecast?structuredClone(plan.localCapacityForecast):null;
      const localSeal=localCapacity?hash(localCapacity):null;
      const configuration=plan?.configurationForecast;
      const mobilitySeal=plan?.mobilityForecast?hash(plan.mobilityForecast):null;
      const mechanismSeal=plan?.mechanismForecast?hash(plan.mechanismForecast):null;
      const indicatorProbeSeal=plan?.indicatorProbeForecast?hash(plan.indicatorProbeForecast):null;
      const previewReadSeal=plan?.witnessedPreviewForecast?hash(plan.witnessedPreviewForecast):null;
      const occupancySeal=plan?.occupancyForecast?hash(plan.occupancyForecast):null;
      const territorySeal=plan?.territoryForecast?hash(plan.territoryForecast):null;
      const activationSeal=plan?.activationForecast?hash(plan.activationForecast):null;
      const retainedSeal=plan?.retainedForecast?hash(plan.retainedForecast):null;
      const siteSeal=plan?.instrumentForecast?hash(plan.instrumentForecast):null;
      const transportSeal=plan?.transportForecast?hash(plan.transportForecast):null;
      const forecast = plan?.exchangeForecast;
      const forecastSeal = forecast ? hash([forecast.roles,forecast.refs,forecast.steps,forecast.alternatives,forecast.aims]) : null;
      const began = performance.now();
      board = await games.dispatch({
        type: 'action',
        actionId: action.id,
        ...(action.id === 6 ? { data: action.data } : {}),
      });
      const executionMs = performance.now() - began;
      if (orientedProposal) dispatchedOriented = orientedContinuityEvidence(ownBefore,
        board.level === previous.level && board.levelsCompleted === previous.levelsCompleted
          ? observeOrientedContinuity(board.frame, orientedProposal, orientedScene) : null);
      if (dispatchedOpening !== undefined)
        dispatchedOpening = measureOpeningReturn(dispatchedOpening, board.frame, board.levelsCompleted);
      if (populationProposal)
        dispatchedPopulation = measurePopulationReturn(dispatchedPopulation, board.frame, populationProposal,
          populationScene, board.levelsCompleted);
      if (dispatchedPassage !== undefined)
        dispatchedPassage = observePassageReturn(dispatchedPassage,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedPassenger !== undefined)
        dispatchedPassenger = await observePassengerReturn(dispatchedPassenger, board.frame, board.levelsCompleted);
      if (dispatchedCrossing !== undefined)
        dispatchedCrossing = observeCrossingContinuityReturn(dispatchedCrossing,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedSupportSelection !== undefined)
        dispatchedSupportSelection = observeSupportSelectionReturn(dispatchedSupportSelection,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedCarrier !== undefined)
        dispatchedCarrier = observeCarrierPreparationReturn(dispatchedCarrier,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedWorkshop !== undefined)
        dispatchedWorkshop = observeWorkshopPhaseReturn(dispatchedWorkshop,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedEdge !== undefined)
        dispatchedEdge = observeMatchingEdgeReturn(dispatchedEdge,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedPanel !== undefined)
        dispatchedPanel = observePublicPanelReturn(dispatchedPanel,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedSurface !== undefined)
        dispatchedSurface = observeSurfaceReturn(dispatchedSurface,
          board.level === previous.level && board.levelsCompleted === previous.levelsCompleted ? board.frame : null);
      if (dispatchedGrid !== undefined)
        dispatchedGrid = observeGridReturn(dispatchedGrid, board.frame, board.levelsCompleted);
      issued++;
      if (process.env.SIC_STUDY_PROGRESS === '1' && issued % 100 === 0)
        console.log(JSON.stringify({ code, level:board.level, issued, seconds:Math.round(process.uptime()) }));
      if (replayCommands)
        replayCommands.push({id:action.id, ...(plan?.contactFrontierForecast ? {contactFrontier:plan.contactFrontierForecast} : {}), ...(localSeal?{localCapacity,localSeal}:{}), ...(plan?.family ? {family:plan.family} : {}), ...(forecastSeal ? { forecastSeal } : {}), ...(frameSeal ? {frameSeal}:{}), ...(activationSeal?{activationSeal}:{}), ...(territorySeal?{territorySeal}:{}), ...(occupancySeal?{occupancySeal}:{}), ...(previewReadSeal?{previewReadSeal}:{}), ...(indicatorProbeSeal?{indicatorProbeSeal}:{}), ...(mechanismSeal?{mechanismSeal}:{}), ...(mobilitySeal?{mobilitySeal}:{}), ...(terminalContactSeal?{terminalContactSeal}:{}), ...(retainedSeal ? {retainedSeal}:{}), ...(transportSeal ? {transportSeal} : {}), ...(siteSeal ? {siteSeal,siteStepSeal:hash(plan.instrumentPosition??null)} : {}), ...(action.id === 6 ? { data:action.data } : {}),
          ...(plan?.compositionForecast?{composition:plan.compositionForecast}:{}),
          ...(plan?.roleArrangementForecast?{roleArrangement:plan.roleArrangementForecast}:{}),
          ...(plan?.reactiveContactForecast?{reactiveContact:plan.reactiveContactForecast}:{}),
          ...(plan?.operandForecast?{operand:plan.operandForecast}:{}),
          ...(plan?.fieldForecast?{field:plan.fieldForecast}:{}),
          ...(plan?.terminalContactForecast?.witness?.basis==='unique_contact_hypothesis'?{contactHypothesis:{
            actor:plan.terminalContactForecast.witness.actor,marker:plan.terminalContactForecast.witness.marker,
            from:plan.terminalContactForecast.from,to:plan.terminalContactForecast.to,site:plan.terminalContactForecast.site,
            distance:plan.terminalContactForecast.distance}}:{}),
          from:hash(previous.frame).slice(0,16), to:hash(board.frame).slice(0,16)});
      if (plan?.authority === 'sicOnly') sic++;
      const nextHash = hash(board.frame);
      if (!source) observeCoverage(previous, board, action, nextHash);
      if (plan?.family === 'sic_test_observed_compositions') {
        trials++;
        if (hash(previous.frame) !== nextHash) changes++;
        if (!seen.has(nextHash)) newScenes++;
        if (plan.need?.satisfactionContract === 'observe_change_in_pair_distance') relational++;
        trialActions[action.id] = (trialActions[action.id] ?? 0) + 1;
      }
      seen.add(nextHash);
      trajectory.update(
        JSON.stringify([action, board.frame, board.frames, board.level, board.levelsCompleted, board.state])
      );
      if (configuration && replayCommands)
        Object.assign(replayCommands.at(-1), {configuration, configurationSeal:hash(configuration)});
      if(plan?.cooperativeTransportForecast && replayCommands)Object.assign(replayCommands.at(-1),{cooperative:plan.cooperativeTransportForecast});
      if(plan?.landmarkForecast && replayCommands)Object.assign(replayCommands.at(-1),{landmark:plan.landmarkForecast});
      if(plan?.cursorSelectionForecast && replayCommands){
        const cursor=plan.cursorSelectionForecast;
        Object.assign(replayCommands.at(-1),{cursorStage:cursor.stage,cursorEvidence:hash(cursor),
          observedSubjects:[cursor.source.box,cursor.target.box]});
        if(cursor.decisionMode)Object.assign(replayCommands.at(-1),{decisionMode:cursor.decisionMode});
        if(cursor.contrast)Object.assign(replayCommands.at(-1),{controlContrast:cursor.contrast});
        if(cursor.repairOptions)Object.assign(replayCommands.at(-1),{repairOptions:cursor.repairOptions,triedMotors:cursor.triedMotors});
        if(cursor.beyondReturn)Object.assign(replayCommands.at(-1),{beyondReturn:true});
        if(cursor.projectedMove) Object.assign(replayCommands.at(-1),{cursorMotor:cursor.projectedMove.command,
          cursorDelta:cursor.projectedMove.delta});
      }
      if (source)
        steps.push({
          a: action.id,
          data: action.data,
          family: plan?.family,
          from: hash(previous.frame).slice(0, 16),
          to: hash(board.frame).slice(0, 16),
          patch: clickPatch(previous.frame, action.data),
          ...changeSummary(previous.frame, board.frame, action.data),
        });
      return { observation: observation(), executionMs };
    },
  });
  try {
    if (!agent.snapshot.canRun) throw Error('Invalid initial agent state: ' + agent.snapshot.message);
    for (let level = start; level <= finish; level++) {
      levelCoverage = emptyCoverage();
      seen.clear();
      seen.add(hash(board.frame));
      const actionsBefore = issued,
        wonBefore = board.levelsCompleted;
      const probesBefore = trials,
        effectsBefore = changes,
        newBefore = newScenes,
        relationalBefore = relational;
      let previousIssued;
      do {
        previousIssued = issued;
        const left = cap - (issued - actionsBefore);
        await agent.run(Math.min(600, left));
        if (agent.snapshot.status === 'error') throw Error(agent.snapshot.message);
      } while (issued > previousIssued && issued - actionsBefore < cap && board.level === level &&
        board.levelsCompleted === wonBefore && board.state !== 'WIN' && board.state !== 'GAME_OVER' &&
        agent.snapshot.canRun && agent.snapshot.status !== 'stopped');
      const snapshot = agent.snapshot;
      if (snapshot.status === 'error') throw Error(snapshot.message);
      const won = board.levelsCompleted > wonBefore || board.level > level || board.state === 'WIN';
      levels.push({
        level,
        won,
        actions: issued - actionsBefore,
        reason: snapshot.reason ?? null,
        state: board.state,
        compositionTrials: trials - probesBefore,
        changedTrials: changes - effectsBefore,
        newScenes: newScenes - newBefore,
        relational: relational - relationalBefore,
        ...(!source
          ? {
              uniqueImages: levelCoverage.images.size,
              returns: levelCoverage.returns,
              replayed: levelCoverage.replayed,
              controls: [...levelCoverage.actions].sort(),
              pairs: levelCoverage.pairs.size,
              translated: levelCoverage.translated,
              returnedPositions: levelCoverage.returnedPositions,
            }
          : {}),
      });
      if (!won || snapshot.status === 'stopped') break;
    }
    if (issued !== sic) throw Error('Incomplete SIC authority: ' + sic + '/' + issued);
    return {
      code,
      solver,
      ...(solver==='sic' ? {relationMode:packRevision?.configuration.relationMode??'active'} : {}),
      start,
      finish,
      cap,
      ...(process.env.SIC_STUDY_WORKERS ? {parallelWorkers:Number(process.env.SIC_STUDY_WORKERS)} : {}),
      initial,
      initialCompleted,
      ...(executedTickets ? {executedTickets} : {}),
      ...(withdrawal?{withdrawal}:{}),
      ...(prefixFile ? { sourcePrefixActions: entryActions } : {}),
      ...(lesson?{observedPriorLevelActions:lesson.length}:{}),
      levels,
      issued,
      sic,
      resets,
      trials,
      changes,
      newScenes,
      relational,
      trialActions,
      trajectory: trajectory.digest('hex'),
      ...(replayCommands ? { replayCommands } : {}),
      preparation: [...preparation.values()].map(
        ({
          epoch,
          access,
          equation,
          projection,
          exchange,
          transport,
          instrument,
          frame,
          activation,
          territorial,
          terminalContact,mobilityProbe,mechanism,localRepeat,cueSearch,relativePlacement,
          unreadIndicator,
          witnessedPreview,
          occupancy,
          retained,
          transfer,
          frontier,
          condition,
          delayed,
          phase,
          hypothesis,
          result,
          longer,
          actor,
          from,
          to,
          localPath,
          revision,
          refs,
          trainedSite,
          testSite,
          predicted,
          actual,
          bareEffect,
          enabledMotion,
          strictMatch,
          actionIndex,
          precondition,
          capability,
          predictedGap,
        }) => ({
          level: (epoch ?? 1) + start - 1,
          phase,
          hypothesis,
          result,
          longer,
          actor,
          from,
          to,
          localPath,
          revision,
          refs,
          trainedSite,
          testSite,
          predicted,
          actual,
          bareEffect,
          enabledMotion,
          strictMatch,
          actionIndex,
          precondition,
          capability,
          predictedGap,
          ...(access ? {access} : {}),
          ...(equation ? {equation} : {}),
          ...(terminalContact?{terminalContact}:{}), ...(mobilityProbe?{mobilityProbe}:{}), ...(mechanism?{mechanism}:{}), ...(localRepeat?{localRepeat}:{}),
          ...(cueSearch?{cueSearch}:{}),
          ...(relativePlacement?{relativePlacement}:{}),
          ...(unreadIndicator ? {unreadIndicator} : {}),
          ...(witnessedPreview ? {witnessedPreview} : {}),
          ...(occupancy ? {occupancy} : {}),
          ...(territorial ? {territorial} : {}),
          ...(activation ? {activation} : {}),
          ...(frame ? {frame} : {}),
          ...(retained ? {retained} : {}),
          ...(instrument ? {instrument} : {}),
          ...(transport ? {transport} : {}),
          ...(exchange ? {exchange} : {}),
          ...(projection ? {projection} : {}),
          ...(delayed ? { delayed } : {}),
          ...(frontier ? {frontier} : {}),
          ...(condition ? {condition} : {}),
          ...(transfer ? {transfer} : {}),
        })
      ),
      ...(cursorAudit ? {cursorAudit} : {}),
      ...(boundaryAudit ? {boundaryAudit} : {}),
      ...(packRevision ? {packDigest:packRevision.digest} : {}),
      ...(source ? { steps } : {}),
    };
  } finally {
    agent.dispose();
  }
}

const catalogue = source
  ? (await load(solverRoot, 'src/games/catalog.ts')).GAME_CATALOG.filter((game) => game.group !== 'custom_4').map((game) => game.code).sort()
  : cohort.split(',');
if (source && (catalogue.length !== 100 || (cohort === 'source' && (start !== 1 || finish !== 1)))) throw Error('Invalid source cohort');
const selected = cohort.startsWith('source:') ? cohort.slice(7).split(',') : catalogue;
if (selected.some((code) => !catalogue.includes(code))) throw Error('Game outside cohort');
const [index, shards] = shardArg.split('/').map(Number);
const variation = process.env.SIC_STUDY_SOURCE_INTERFACE;
if (variation && !source) throw Error('Interface variations apply only to the source cohort');
const forkFile = process.env.SIC_STUDY_SOURCE_FORKS;
if (forkFile && (!source || start !== finish || variation || process.env.SIC_STUDY_PUBLIC_PREFIX || process.env.SIC_STUDY_OBSERVED_LESSON))
  throw Error('A source fork requires one direct-entry source level');
const forks = forkFile ? JSON.parse(await readFile(forkFile, 'utf8')) : null;
const games = source
  ? sourceInterface(await sourceBackend(environment), variation)
  : (await load(environment, 'src/runtime/native-game-dispatcher.ts')).createGameDispatcher(() => {
      throw Error('Native evaluation unexpectedly requested a legacy game');
    });
const jobs = forks ? forks.filter(f => selected.includes(f.code) && f.level === start)
  : selected.map(code => ({code}));
for (const job of jobs.filter((_, i) => i % shards === index)) {
  const {code} = job;
  try {
    const result = await run(code, forks ? fromSourceFork(games, job) : games);
    if (forks) result.sourceFork = { id: job.id, prefix: job.prefix, arm: job.arm, initial: job.initial };
    if (variation) result.sourceInterface = variation;
    await appendFile(output, JSON.stringify(result) + '\n');
    console.log(
      code,
      result.levels.map((level) => [level.won, level.actions])
    );
  } catch (error) {
    await appendFile(output, JSON.stringify({ code, ...(forks ? {sourceFork: job.id} : {}), error: String(error) }) + '\n');
    process.exitCode = 1;
  }
}
