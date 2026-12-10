import { explainWorkshopChoice, workshopTimeline } from './observed-service-or-view.ts';
import { panelSettingChoice } from './panel-service-clarity.ts';
import { panelMatchingChoice } from './choice-visual-rationales.ts';
import { measurePanelService, panelServiceProjection, remotePanelServiceChoices, type PanelLattice, type RemotePanelServiceChoice } from '../logos-engine/v6-panel-service-observation.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { bestLocalActivity } from './observed-panel-services.ts';
import type { NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { choosePreparedConfiguration, preparedConfigurationFacts, preparedConfigurationModule } from './prepared-configuration-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumResolutionExplanationLength } from './plan-step.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { matchesServiceChain, measuredServiceChain, prepareServiceChain, type ChainReturn, type Panel, type Pattern, type Scene } from './panel-service-chain.ts';
import { matchesWorkshopState, measureWorkshopLayout, measureWorkshopState, nextWorkshopEdit, planWorkshopTurn,
  type WorkshopLayout, type WorkshopState, type WorkshopTurn } from './stocked-service-turn.ts';

export const panelMatchingId = 'sic_panel_matching';
export const verifyPanelConfigurationId = 'sic_verify_matching_panel_configuration';
export const continuePanelChainGroup = 'continue_observed_panel_transport';
export const panelMatchingStrategies = {
  select_matching_activity: 'Select the activity whose receiver matches the material',
  test_shared_application: 'Run the prepared activities together',
} as const;
type Transfer = RemotePanelServiceChoice & { panel: Panel };
type Delivery = { panelId: string; material: number; roomMarker: number };
type State = { epoch: number; symbols: Pattern[]; attempts: string[]; stopped: boolean; evidence: string[];
  verifiedEditRef?: string; verifiedTransferEditRef?: string; transport?: Pattern; lattices?: PanelLattice[];
  transportProof?: [string, string];
  workshop?: WorkshopLayout; workshopTurn?: WorkshopTurn };
type LearnedSymbols = { completed: number; symbols: Pattern[]; proof: string; transport?: Pattern;
  transportProof?: [string, string]; lattices?: PanelLattice[] };
type ChainEditReturn = { panelId: string; row: number; col?: number; previous: NativeRecord[] };
type WorkshopAction = { expected: WorkshopState; edit?: { panel: number; row: number; col: number; pause: boolean } };
type Destination = { panel: number; material: number; room: number; receiver: NativePoint };
type PanelOutput = { panelId: string; value: number };
type Proposal = NativeProposal & { local: State; symbols: Pattern[]; expected: NativeRecord[] | null; attempt: string; needId: string;
  outputs?: PanelOutput[]; deliveries?: Delivery[]; destinationEdit?: boolean; destination?: Destination;
  chainEdit?: ChainEditReturn; chainReturn?: ChainReturn; transport?: Pattern; workshopAction?: WorkshopAction };
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

type ChainTask = NonNullable<ReturnType<typeof prepareServiceChain>>['tasks'][number];

function explainChainTask(task: ChainTask, panel: number, palette: readonly string[]) {
  const material = task.panel.material === null ? 'the selected material' : `the ${colorName(task.panel.material, palette)} material`;
  const room = colorName(task.panel.room_marker, palette);
  if (task.parameter && task.next) return `Panel ${panel} can transfer ${material} from the ${room} room to the ${colorName(task.next.room, palette)} room.`;
  if (task.next) return `Panel ${panel} can turn ${material} into ${colorName(task.next.material, palette)} material in the ${room} room.`;
  return `Panel ${panel} has a receiver for ${material} in the ${room} room.`;
}

function describeChainState(chain: ChainReturn, palette: readonly string[], projected: boolean) {
  const worker = chain.workers.map(({ room }, i) => `Panel ${i + 1} ${projected ? 'should show' : 'shows'} the ${colorName(room, palette)} room.`);
  const stock = chain.stocks.map(({ room, materials }) => {
    const colors = materials.map(ink => colorName(ink, palette));
    const available = colors.length ? `material in ${new Intl.ListFormat('en').format(colors)}` : 'no available material';
    return `The ${colorName(room, palette)} room ${projected ? 'should list' : 'lists'} ${available}.`;
  });
  return [...worker, ...stock].join(' ');
}

function describeDeliveredMaterials(deliveries: readonly Delivery[], palette: readonly string[]) {
  return deliveries.map(({ material, roomMarker }, i) => `Panel ${i + 1} shows ${colorName(material, palette)} material in the ${colorName(roomMarker, palette)} room.`).join(' ');
}

function describePanelOutputForecast(outputs: readonly PanelOutput[], scene: Scene, palette: readonly string[]) {
  return scene.panels.flatMap((panel, index) => {
    const output = outputs.find(item => item.panelId === panel.id);
    if (!output || panel.material === null) return [];
    return [`Panel ${index + 1} shows a selected transformation from ${colorName(panel.material, palette)} to ${colorName(output.value, palette)}.`];
  }).join(' ');
}

function describePanelOutputReturn(outputs: readonly PanelOutput[], before: Scene, after: Scene | null, palette: readonly string[]) {
  const details = before.panels.flatMap((panel, index) => {
    const output = outputs.find(item => item.panelId === panel.id);
    if (!output) return [];
    const label = `Panel ${index + 1}`;
    const expected = colorName(output.value, palette);
    const returned = after?.panels.find(item => item.id === panel.id);
    if (!returned || returned.material === null)
      return [{ text: `${label} was expected to show ${expected} material. The returned panel does not establish its selected material.`, focus: [] }];
    const actual = colorName(returned.material, palette);
    const prior = panel.material === null ? '' : ` after showing ${colorName(panel.material, palette)}`;
    const text = `${label} shows ${actual} material${prior}${returned.material === output.value ? ', as expected' : ` (expected ${expected})`}.`;
    const sites = [panel, returned].flatMap(panelState => {
      const material = panelState.cells.find(cell => cell.col === 0 && cell.solid && cell.outline !== null);
      return material ? [material.bbox] : [];
    });
    const focus = sites.length ? [{ label: `${label} selected material before and after the turn`,
      box: encloseReturnRegions(sites[0]!, sites.slice(1)) }] : [];
    return [{ text, focus }];
  });
  return { text: details.map(item => item.text).join(' '), focus: details.flatMap(item => item.focus) };
}

const listMaterials = new Intl.ListFormat('en');

function workshopRoom(layout: WorkshopLayout, room: number, palette: readonly string[]) {
  return `${colorName(layout.rooms[room]!.marker, palette)} room`;
}

function workshopJob(layout: WorkshopLayout, stock: WorkshopState, panel: number,
  job: NonNullable<WorkshopTurn['jobs'][number]>, palette: readonly string[]) {
  const room = stock.workers[panel]!, material = colorName(layout.materials[job.input]!, palette);
  const location = workshopRoom(layout, room, palette);
  if (job.kind === 'move') return `The plan gives panel ${panel + 1} the transfer of ${material} material from the ${location} to the ${workshopRoom(layout, job.target, palette)}.`;
  if (job.kind === 'rewrite') return `The plan has panel ${panel + 1} turn ${material} material into ${colorName(layout.materials[layout.rooms[room]!.output]!, palette)} material in the ${location}.`;
  return `The plan has panel ${panel + 1} use the ready receiver in the ${location} for ${material} material.`;
}

function describeWorkshopStock(layout: WorkshopLayout, stock: WorkshopState, palette: readonly string[], projected: boolean) {
  const workers = stock.workers.map((room, panel) => `Panel ${panel + 1} ${projected ? 'should show' : 'shows'} the ${workshopRoom(layout, room, palette)}.`);
  const rooms = stock.stock.map((counts, room) => {
    const available = counts.flatMap((count, i) => count ? [`${count} ${colorName(layout.materials[i]!, palette)} ${count === 1 ? 'piece' : 'pieces'}`] : []);
    const inventory = available.length ? listMaterials.format(available) : 'no pieces of material';
    const readiness = stock.hot[room] ? 'cooling' : 'ready';
    return `The ${workshopRoom(layout, room, palette)} ${projected ? 'should contain' : 'contains'} ${inventory}. Its receiver ${projected ? 'should be' : 'is'} ${readiness}.`;
  });
  return [...workers, ...rooms].join(' ');
}

function workshopReservation(layout: WorkshopLayout, stock: WorkshopState, panel: number,
  job: NonNullable<WorkshopTurn['jobs'][number]>, palette: readonly string[]) {
  const room = stock.workers[panel]!, count = stock.stock[room]![job.input]!, material = colorName(layout.materials[job.input]!, palette);
  return { count, material, room: `the ${workshopRoom(layout, room, palette)}` };
}

function explainWorkshopTurn(layout: WorkshopLayout, turn: WorkshopTurn, jobs: readonly string[], palette: readonly string[]) {
  const assignment = jobs.length ? [...jobs, 'Run these jobs together and compare the stock afterward.'].join(' ')
    : 'Run a turn with the panels paused and check when the receivers are ready again.';
  const search = turn.search;
  if (!search) return assignment;
  const path = `SIC found a schedule that uses all the remaining material in ${search.turns} ${search.turns === 1 ? 'turn' : 'turns'}, starting with this assignment.`;
  const ranking = search.favoredRemainingWork ? 'The search gave extra weight to reducing the work that would remain.'
    : 'The search examined schedules with the lowest estimated total number of turns first.';
  const destinations = new Set(turn.jobs.flatMap(job => job?.kind === 'move' ? [job.target] : []));
  const capacity = [...destinations].map(room => {
    const count = turn.expected.stock[room]!.reduce((sum, pieces) => sum + pieces, 0);
    return `The ${workshopRoom(layout, room, palette)} would use ${count} of its ${layout.rooms[room]!.places.length} slots after the turn.`;
  });
  const detailed = [path, ranking, assignment, ...capacity].join(' ');
  if (detailed.length <= maximumResolutionExplanationLength) return detailed;
  const main = [path, assignment].join(' ');
  return main.length <= maximumResolutionExplanationLength ? main : [path, ranking].join(' ');
}

function panelServiceReason(service: NonNullable<ReturnType<typeof bestLocalActivity>>): string {
  const site = boardPixelLocation(...service.observed_site);
  return service.kind === 'displayed_receiver'
    ? `The receiver shown at ${site} is the only receiver in this room that matches the current material. Selecting it prepares the shared turn.`
    : `The activity shown at ${site} changes the current material into one a receiver in this room can accept. SIC selects it because no receiver here accepts the material as it is.`;
}

function matchedTransfers(scene: Scene): Transfer[] | null {
  if (new Set(scene.panels.map(panel => panel.room_marker)).size !== scene.panels.length) return null;
  const transfers: Transfer[] = [];
  for (const panel of scene.panels) {
    const choices = remotePanelServiceChoices(scene.panels, panel).filter(({ operator }) =>
      operator.outline === panel.selection_color && !panel.operators.some(service => service.control?.row === operator.row));
    if (choices.length !== 1) return null;
    transfers.push({ panel, ...choices[0]! });
  }
  return new Set(transfers.map(transfer => transfer.roomMarker)).size === transfers.length ? transfers : null;
}

function measuredMatch(proposal: Proposal, rows: NativeRows) {
  const returned = proposal.expected && measurePanelService(rows, proposal.symbols);
  return !!returned && equal(panelServiceProjection(returned), proposal.expected);
}

function observedApplication(proposal: Proposal, rows: NativeRows): boolean {
  const scene = measurePanelService(rows, proposal.symbols) as Scene | null;
  if (!scene) return false;
  if (proposal.deliveries) return proposal.deliveries.every(({ panelId, material, roomMarker }) =>
    scene.panels.some(panel => panel.id === panelId && panel.material === material && panel.room_marker === roomMarker
      && panel.services.some(service => service.kind === 'displayed_receiver' && service.input === material)));
  return !!proposal.outputs?.every(({ panelId, value }) => scene.panels.some(panel => panel.id === panelId && panel.material === value));
}

function observedChain(proposal: Proposal, rows: NativeRows): Scene | null {
  const scene = measurePanelService(rows, proposal.symbols, proposal.local.lattices) as Scene | null;
  if (!scene) return null;
  if (proposal.chainReturn) return matchesServiceChain(scene, proposal.chainReturn) ? scene : null;
  const edit = proposal.chainEdit;
  if (!edit) return null;
  const current = panelServiceProjection(scene);
  if (current.length !== edit.previous.length || current.some((item, index) => {
    const previous = edit.previous[index]!;
    return item.id === edit.panelId
      ? item.id !== previous.id || item.material !== previous.material || item.room_marker !== previous.room_marker
        || !equal(item.activity, [edit.row])
      : !equal(item, previous);
  })) return null;
  if (edit.col === undefined) return scene;
  const panel = scene.panels.find(item => item.id === edit.panelId);
  return panel?.cells.some(cell => cell.row === edit.row && cell.col === edit.col && cell.outline === panel.selection_color) ? scene : null;
}

function observedWorkshop(proposal: Proposal, rows: NativeRows): boolean {
  const { local, workshopAction } = proposal;
  if (!workshopAction || !local.workshop || !local.lattices) return false;
  const scene = measurePanelService(rows, local.symbols, local.lattices, true) as Scene | null;
  if (!scene || !matchesWorkshopState(measureWorkshopState(rows, scene, local.workshop), workshopAction.expected)) return false;
  const edit = workshopAction.edit;
  if (!edit) return true;
  const panel = scene.panels[edit.panel];
  if (!panel) return false;
  return edit.pause ? !panel.activity_controls.some(cell => cell.outline === panel.selection_color)
    : panel.cells.some(cell => cell.row === edit.row && cell.col === edit.col && cell.outline === panel.selection_color);
}

export function createSicVerifyPanelConfiguration(): NativeFamily<Proposal> {
  let state: State | null = null;
  let retained: LearnedSymbols | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyPanelConfigurationId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(choosePreparedConfiguration, {}, await preparedConfigurationModule());
    },
    proposeInSubquestion(_group, entry, observation, rows, inputs, remaining, execution) {
      return this.proposeInGroup!(entry, observation, rows, inputs, remaining, execution);
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== continuePanelChainGroup) return this.propose(observation, rows, inputs, remaining, execution);
      const scope = observation.observation_ref.split(':epoch:')[0]!;
      if (!retained?.transport?.length || retained.transportProof?.length !== 2 || retained.completed !== observation.levels_completed
        || retained.transportProof[0] === retained.transportProof[1]
        || !retained.transportProof.every(ref => ref.startsWith(scope + ':epoch:'))) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal && equal(proposal.local.transport, retained.transport)
        && (proposal.chainEdit || proposal.chainReturn || proposal.workshopAction) ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6') || !observation.available_action_refs.includes('ACTION5')) return null;
      const learned = retained?.completed === observation.levels_completed ? retained : null;
      let local: State = state?.epoch === observation.level_epoch ? state :
        { epoch: observation.level_epoch, symbols: learned?.symbols ?? [], attempts: [], stopped: false,
          evidence: learned ? [...(learned.transportProof ?? []), learned.proof] : [],
          ...(learned?.transport ? { transport: learned.transport, ...(learned.transportProof ? { transportProof: learned.transportProof } : {}) } : {}) };
      if (local.stopped || !local.workshop && local.attempts.length >= (local.lattices ? 48 : 16)) return null;
      let scene = measurePanelService(rows, local.symbols, local.lattices) as Scene | null;
      if (local.workshop || !scene && learned?.lattices && local.transport) {
        const lattices = local.lattices ?? learned?.lattices;
        if (!lattices?.length || !local.transport) return null;
        const measured = measurePanelService(rows, local.symbols, lattices, true) as Scene | null;
        if (!measured) return null;
        const layout = local.workshop ?? measureWorkshopLayout(rows, measured, lattices[0]!.unit);
        const stock = layout && measureWorkshopState(rows, measured, layout);
        if (!layout || !stock) return null;
        const now = execution?.now ?? (() => performance.now());
        const turn = local.workshopTurn ?? planWorkshopTurn(layout, stock, Math.min(12, remaining),
          () => !!execution?.signal?.aborted || now() >= (execution?.deadlineMs ?? Infinity));
        if (!turn) return null;
        const edit = nextWorkshopEdit(measured, layout, stock, turn, local.transport);
        if (edit === undefined) return null;
        const point = edit?.cell.point, command: NativeCommand = point ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }
          : { action_ref: 'ACTION5', data: {} };
        const attempt = JSON.stringify([stock, panelServiceProjection(measured), command]);
        if (local.attempts.includes(attempt)) return null;
        const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref,
          ...new Set([...local.evidence, ...(local.transportProof ?? [])].filter(item => item !== ref))];
        const mode = execution?.reasoningMode ?? 'solving', reuseEdit = !!point && !!local.verifiedEditRef;
        const facts = preparedConfigurationFacts(mode, { pendingWithKnownEdit: reuseEdit, pendingWithUntestedEdit: !!point && !reuseEdit,
          readyForFirstApplication: !point });
        const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
        const strategy = reuseEdit ? 'P02' : 'P05';
        if (decision?.result !== strategy) return null;
        const goal = { kind: 'schedule_counted_stock_with_cooling', scope: ref.split(':revision:', 1)[0]!, subjects: ['measured_workshop_stock'],
          parentObjective: 'G_official_completion', satisfactionContract: 'official_progress_after_consuming_the_materials' };
        const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = 'panel-matching:' + need.id;
        const job = edit && turn.jobs[edit.panel], label = !edit ? 'Run the reserved jobs and compare the remaining stock and station readiness'
          : edit.pause ? 'Pause this worker to leave the reserved crates available'
            : edit.cell.col === 0 ? 'Select the material reserved for this worker'
              : job?.kind === 'move' ? 'Prepare the transfer to a room with a free slot'
                : job?.kind === 'rewrite' ? 'Prepare the local transformation' : 'Select the station that can accept the reserved material';
        const palette = observation.palette ?? [];
        const reservation = edit && job ? workshopReservation(layout, stock, edit.panel, job, palette) : null;
        const jobs = turn.jobs.flatMap((selected, i) => selected ? [workshopJob(layout, stock, i, selected, palette)] : []);
        const selectedJob = edit && job ? workshopJob(layout, stock, edit.panel, job, palette) : null;
        const receiverSite = edit && job?.kind === 'burn' ? layout.rooms[stock.workers[edit.panel]!]!.furnace : null;
        const explanation = !edit ? {
          why: explainWorkshopTurn(layout, turn, jobs, palette),
          expected: describeWorkshopStock(layout, turn.expected, palette, true),
        } : {
          why: edit.pause ? 'The plan reserved jobs for the other workers. Pausing this worker keeps it from using stock outside the plan.'
            : edit.cell.col === 0 && reservation && selectedJob ? `Reserve one ${reservation.material} piece for panel ${edit.panel + 1}. SIC counted ${reservation.count} in ${reservation.room}. ${selectedJob}`
            : selectedJob && receiverSite ? `${selectedJob} The receiver at ${boardPixelLocation(...receiverSite)} has its ready appearance.`
            : job?.kind === 'rewrite' && selectedJob ? selectedJob
            : job?.kind === 'move' ? 'The receiving room has a free slot for this material, and the transfer keeps the next job possible.'
            : job?.kind === 'rewrite' ? 'This room displays a transformation for the reserved material.'
            : 'This room displays a receiver for the reserved material, and the measured state says it is ready.',
          expected: 'Check that this setting changes to the planned job while the existing stock stays in place.',
        };
        const choice = explainWorkshopChoice(layout, stock, turn, edit ? { panel: edit.panel,
          col: edit.cell.col, point: edit.cell.point, pause: edit.pause } : null, evidence);
        const binding = point && await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
        const next = { ...local, lattices, workshop: layout, workshopTurn: turn };
        return { status: 'proposed', kind: verifyPanelConfigurationId, actions: [command], local: next, symbols: local.symbols,
          expected: null, attempt, needId: need.id,
          workshopAction: { expected: edit ? stock : turn.expected, ...(edit ? { edit: { panel: edit.panel,
            row: edit.cell.row, col: edit.cell.col, pause: edit.pause } } : {}) },
          binding: { observation_ref: ref, level_epoch: observation.level_epoch },
          steps: [{ action: command, expected_after: null, ...(binding ? { point_binding: binding } : {}), resolutionExplanation: { ...explanation, choice } }],
          sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
            edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
          sicSituationCard: { strategy, need: 'Use the available crates and schedule the next jobs', mode, situation: label,
            agenda: [], evidence, triggerCard: decision.receipt.workflow, panels: measured.panels.map(panel => panel.bbox) },
          question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
          sicLocalDecision: { strategy, objective: { id, label, parent: goal.parentObjective }, need },
          compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + goal.parentObjective] }],
          bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: goal.parentObjective, purpose: label,
            evidence, preconditions: {}, preserve_refs: [], actions: [command], outcome_guard: { path: ['value'], contains: id } } };
      }
      if (!scene || scene.panels.length < 2 || scene.panels.length > 6) return null;
      const choices = scene.panels.map(panel => {
        const service = bestLocalActivity(panel);
        return { panel, service, control: service?.control };
      });
      const localReady = choices.every(({ control }) => !!control);
      const transfers = localReady || local.lattices ? null : matchedTransfers(scene);
      const needsChain = !!local.lattices || !localReady && !transfers;
      if (needsChain && !local.lattices && local.transport) {
        const measured = measurePanelService(rows, local.symbols, []) as Scene | null;
        if (!measured || measured.panels.some(panel => !panel.lattice)) return null;
        scene = measured;
        local = { ...local, lattices: measured.panels.map(panel => panel.lattice!) };
      }
      const chain = needsChain && local.transport ? prepareServiceChain(scene, local.transport) : null;
      if (needsChain && !chain) return null;
      const proposed = localReady && !chain ? choices.find(({ panel, control }) => control!.outline !== panel.selection_color) : null;
      const destinationEdit = transfers?.find(({ panel, parameter }) => parameter.outline !== panel.selection_color);
      const point = chain?.edit?.parameter?.point ?? chain?.edit?.control.point ?? destinationEdit?.parameter.point ?? proposed?.control?.point ?? null;
      const command: NativeCommand = point ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }
        : { action_ref: 'ACTION5', data: {} };
      const projection = panelServiceProjection(scene);
      const attempt = JSON.stringify([projection, command]);
      if (local.attempts.includes(attempt)) return null;
      const symbols = [...new Map([...local.symbols, ...scene.panels.flatMap(panel => panel.services.map(service => service.symbol))]
        .map(symbol => [JSON.stringify(symbol), symbol])).values()];
      const expected = point && !chain ? projection.map(panel => {
        if (proposed && panel.id === proposed.panel.id) return { ...panel, activity: [proposed.control!.row] };
        if (destinationEdit && panel.id === destinationEdit.panel.id) {
          const { row, col } = destinationEdit.parameter;
          const parameters: number[][] = [...panel.parameters.filter((item: number[]) => item[0] !== row), [row, col]];
          parameters.sort((a, b) => a[0]! - b[0]! || a[1]! - b[1]!);
          return { ...panel, parameters };
        }
        return panel;
      }) : null;
      const outputs = point || transfers || chain ? [] : choices.flatMap(({ panel, service }) =>
        service?.kind === 'displayed_rewrite' && service.output !== undefined ? [{ panelId: panel.id, value: service.output }] : []);
      const deliveries = point ? null : transfers?.map(({ panel, roomMarker }) => ({
        panelId: panel.id, material: panel.material!, roomMarker,
      }));
      const transportControls = deliveries ? transfers?.map(({ panel, operator }) =>
        panel.activity_controls.find(control => control.row === operator.row)?.pattern) : null;
      const transport = transportControls?.[0] && transportControls.every(pattern => equal(pattern, transportControls[0]))
        ? transportControls[0] : undefined;
      const ref = observation.observation_ref;
      const editRef = destinationEdit || chain?.edit?.parameter ? local.verifiedTransferEditRef : local.verifiedEditRef;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(local.transportProof ?? []), ...(editRef ? [editRef] : [])]
        .filter(item => item !== ref))];
      const mode = execution?.reasoningMode ?? (point ? 'assimilation' : 'solving');
      const reuseEdit = !!point && !!editRef;
      const facts = preparedConfigurationFacts(mode, { pendingWithKnownEdit: reuseEdit, pendingWithUntestedEdit: !!point && !reuseEdit,
        readyForFirstApplication: !point });
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = reuseEdit ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const phase = proposed ? 'select_matching_activity' : 'test_shared_application';
      const deliverySituation = destinationEdit ? 'Select a room that displays a receiver for this material and verify that the selection changes.'
        : 'Each material has a different matching destination. Run the activities and check the room marker and material in each panel.';
      const editedTask = chain?.tasks.find(task => task.panel.id === chain.edit?.panel.id);
      const chainLabel = chain?.edit
        ? chain.edit.parameter ? 'Select the receiving room where this material can be processed'
          : editedTask?.parameter ? 'Select transfer to reach the next activity'
          : editedTask?.next ? 'Select the local transformation that prepares the next activity'
          : 'Select the local receiver that accepts this material'
        : 'Run the prepared activities and check the stock in each room after the turn';
      const label = chain ? chainLabel : transfers ? destinationEdit ? 'Select the room with the matching receiver' : 'Test the planned deliveries'
        : outputs.length ? 'Run the selected transformations and compare each material return' : panelMatchingStrategies[phase];
      const localService = proposed?.service;
      const serviceReason = localService && panelServiceReason(localService);
      const palette = observation.palette ?? [];
      const chainSetting = editedTask && explainChainTask(editedTask, scene.panels.indexOf(editedTask.panel) + 1, palette);
      const chainTurn = chain && chain.tasks.map(task => explainChainTask(task, scene.panels.indexOf(task.panel) + 1, palette)).join(' ');
      const destination = destinationEdit && destinationEdit.panel.material !== null ? {
        panel: scene.panels.indexOf(destinationEdit.panel) + 1, material: destinationEdit.panel.material,
        room: destinationEdit.roomMarker, receiver: destinationEdit.receiverSite,
      } : null;
      const selectDestination = destination && `Select the ${colorName(destination.room, palette)} room for panel ${destination.panel}. Its receiver at ${boardPixelLocation(...destination.receiver)} accepts the selected ${colorName(destination.material, palette)} material.`;
      const explanation = point ? {
        why: chainSetting ?? selectDestination ?? (destinationEdit ? 'The destination displays a receiver for this material. Selecting it prepares the next delivery.'
          : serviceReason ?? 'The displayed activity accepts the currently selected material.'),
        expected: 'Check that the intended setting changes and that the other panels keep their selections.',
      } : {
        why: chainTurn ? `${chainTurn} Run the prepared activities together.`
          : transfers ? 'The materials have matching receivers in different rooms. One turn can check whether each delivery reaches its own receiver.'
          : outputs.length ? `${describePanelOutputForecast(outputs, scene, palette)} One shared turn tests all selected transformations.`
          : 'Each current selection matches a displayed material requirement. SIC can now test their joint effect.',
        expected: chain ? describeChainState(chain.predicted, palette, true)
          : outputs.length ? 'Compare the selected material in each returned panel with the output its setting displays.'
          : 'Check the returned material and room marker in each panel against the prepared settings.',
      };
      const baseChoice = panelMatchingChoice({ mode: chain ? 'chain' : transfers ? 'transfer' : 'local', editing: !!point,
        pause: false, job: editedTask ? editedTask.parameter ? 'move' : editedTask.next ? 'rewrite' : 'burn'
          : localService?.kind === 'displayed_rewrite' || outputs.length ? 'rewrite' : 'burn',
        material: editedTask?.panel.material ?? destination?.material ?? proposed?.panel.material ?? null,
        output: editedTask?.next?.material ?? localService?.output ?? null, stock: null, capacity: null,
        uniqueReceiver: localService?.kind === 'displayed_receiver', ready: !point, jobs: scene.panels.length,
        turns: null, favoredRemainingWork: false, search: null,
        requirements: chain ? chain.tasks.map(task => ({ material: task.panel.material, room: task.panel.room_marker,
          transfer: !!task.parameter, next: task.next ?? null })) : transfers ? transfers.map(item => ({ material: item.panel.material,
          room: item.roomMarker, receiver: item.receiverSite })) : choices.map(({ panel, service }) => ({ material: panel.material,
          kind: service?.kind ?? null, input: service?.input ?? null, output: service?.output ?? null })) }, evidence);
      const choice = point && destination ? panelSettingChoice(baseChoice, { kind: 'destination', point, ...destination })
        : point && proposed && localService && proposed.panel.material !== null
          ? panelSettingChoice(baseChoice, { kind: 'local', point, panel: scene.panels.indexOf(proposed.panel) + 1,
            material: proposed.panel.material, room: proposed.panel.room_marker, activity: localService.observed_site,
            output: localService.output })
        : point && chain?.edit && editedTask && editedTask.panel.material !== null
          ? panelSettingChoice(baseChoice, { kind: 'chain', point, panel: scene.panels.indexOf(editedTask.panel) + 1,
            material: editedTask.panel.material, room: editedTask.panel.room_marker, next: editedTask.next,
            transfer: !!editedTask.parameter, parameter: !!chain.edit.parameter })
        : baseChoice;
      const parent = 'G_official_completion';
      const objective = { kind: 'apply_matching_material_activities', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['current_materials', 'displayed_receivers'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_applying_the_matching_panel_settings' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `panel-matching:${need.id}`;
      const actions = [command];
      const binding = point && await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
      return { status: 'proposed', kind: verifyPanelConfigurationId, actions, local, symbols, expected, attempt, needId: need.id,
        ...(outputs.length ? { outputs } : {}),
        ...(deliveries ? { deliveries } : {}), ...(transport ? { transport } : {}),
        ...(destinationEdit || chain?.edit?.parameter ? { destinationEdit: true } : {}),
        ...(destination ? { destination } : {}),
        ...(chain?.edit ? { chainEdit: { panelId: chain.edit.panel.id, row: chain.edit.control.row,
          ...(chain.edit.parameter ? { col: chain.edit.parameter.col } : {}), previous: projection } } : chain ? { chainReturn: chain.predicted } : {}),
        steps: [{ action: command, expected_after: null, ...(binding ? { point_binding: binding } : {}), resolutionExplanation: { ...explanation, choice } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Prepare an activity for the material in each panel', mode,
          situation: chain ? chainLabel : transfers ? deliverySituation : proposed ? 'The shown material matches a proposed activity. Verify the selection and the other panels.' :
            outputs.length ? 'The selected activities display the materials needed by the next operation.' :
              'The observed selections match the displayed material requirements. Their joint effect still needs a return.',
          agenda: [], evidence, triggerCard: decision.receipt.workflow, panels: scene.panels.map(panel => panel.bbox),
          ...(chain ? { services: chain.tasks.flatMap(({ site }) => site ? [[site[0], site[1], site[0] + 2, site[1] + 2]] : []) } : {}),
          ...(transfers ? { destinations: (destinationEdit ? [destinationEdit] : transfers)
            .map(({ parameter, receiverSite: [x, y] }) => ({ choice: parameter.bbox, receiver: [x, y, x + 2, y + 2] })) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_panel_projections_bound' : 'current_panel_projections_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.workshopAction) {
        const matched = observedWorkshop(proposal, second);
        return { matched, seal_prefix: true, reason: matched ? 'workshop_reservation_observed' : 'workshop_reservation_contradicted' };
      }
      if (proposal.chainEdit || proposal.chainReturn) {
        const matched = !!observedChain(proposal, second);
        return { matched, seal_prefix: true, reason: matched
          ? proposal.chainReturn ? 'panel_chain_turn_observed' : 'panel_chain_selection_observed' : 'panel_chain_prediction_contradicted' };
      }
      const matched = proposal.expected ? measuredMatch(proposal, second)
        : proposal.deliveries || proposal.outputs ? observedApplication(proposal, second) : null;
      const reason = proposal.deliveries ? matched ? 'panel_deliveries_observed' : 'panel_deliveries_contradicted'
        : proposal.outputs ? matched ? 'panel_material_outputs_observed' : 'panel_material_outputs_contradicted'
        : matched ? 'panel_selection_observed' : 'measure_panel_return';
      return { matched, seal_prefix: true, reason };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      if (after.levels_completed > before.levels_completed) {
        retained = { completed: after.levels_completed, symbols: proposal.symbols, proof: after.observation_ref,
          ...(proposal.local.transport ? { transport: proposal.local.transport } : {}),
          ...(proposal.local.transportProof ? { transportProof: proposal.local.transportProof } : {}),
          ...(proposal.local.lattices ? { lattices: proposal.local.lattices } : {}) };
        if (command.action_ref === 'ACTION5') {
          const { local, symbols, workshopAction, chainReturn, deliveries, outputs } = proposal;
          const scene = measurePanelService(first, symbols, local.lattices, !!workshopAction) as Scene | null;
          if (scene?.panels.length) {
            const bounds = encloseReturnRegions(scene.panels[0]!.bbox, scene.panels.flatMap(panel => [panel.bbox, panel.room]));
            const matches = workshopAction ? (rows: NativeRows) => observedWorkshop(proposal, rows)
              : chainReturn ? (rows: NativeRows) => !!observedChain(proposal, rows)
                : deliveries?.length || outputs?.length ? (rows: NativeRows) => observedApplication(proposal, rows) : null;
            const witness = matches && !matches(first) && observedCompletionFrame(frames ?? [], bounds, matches);
            if (witness) {
              const palette = before.palette ?? [];
              const returnedFrame = witness.frameIndex === null ? undefined : frames?.[witness.frameIndex];
              const outputReturn = outputs && returnedFrame && describePanelOutputReturn(outputs, scene,
                measurePanelService(returnedFrame, symbols) as Scene | null, palette).text;
              if (workshopAction && local.workshop && returnedFrame && witness.frameIndex !== null) {
                const layout = local.workshop;
                const measure = (rows: NativeRows) => {
                  const panels = measurePanelService(rows, symbols, local.lattices, true) as Scene | null;
                  return panels && measureWorkshopState(rows, panels, layout);
                };
                const measured = measure(returnedFrame);
                if (measured) {
                  const timeline = workshopTimeline(layout, frames ?? [], witness.frameIndex, palette, measure, measured);
                  const changed = measured.hot.filter(Boolean).length;
                  const receiverText = changed ? `${changed} ${changed === 1 ? 'receiver differs' : 'receivers differ'} from the initial pattern.`
                    : 'All receivers show their initial pattern.';
                  const animation = timeline.flashes.length && timeline.steadyFrom !== null
                    ? ` The receivers flashed together in ${listMaterials.format(timeline.flashes.map(i => 'frame ' + i))} and stayed ${timeline.darker === false ? 'unchanged' : 'darker'} from frame ${timeline.steadyFrom} through frame ${timeline.last}.` : '';
                  const emptied = timeline.stockFrame && measured.stock.every(row => row.every(n => !n))
                    ? `The rooms were empty by frame ${timeline.stockFrame}. ` : '';
                  return { events: [], resolutionCompletion: witness,
                    resolutionObservation: { schema: 'sic.workshop-return.v1', beforeRef: before.observation_ref,
                      afterRef: after.observation_ref, completed: before.level_epoch, measured, timeline },
                    reviewEvidence: `${emptied}Frame ${timeline.proofFrame} shows the predicted stock and panel assignments. ${receiverText}${animation}` };
                }
              }
              const reviewEvidence = workshopAction
                ? 'The winning animation shows the predicted stock, panel assignments and receiver patterns.'
                : chainReturn ? describeChainState(chainReturn, palette, false)
                : deliveries ? describeDeliveredMaterials(deliveries, palette)
                : outputReturn || 'The winning animation shows each panel with its predicted material after the joint action.';
              return { events: [], resolutionCompletion: witness, reviewEvidence };
            }
            const selected = scene.panels.every(panel => bestLocalActivity(panel)?.control?.outline === panel.selection_color);
            if (workshopAction || chainReturn || deliveries?.length || selected) {
              const reviewEvidence = workshopAction
                ? 'The board shows the selected jobs and stock just before the joint turn.'
                : chainReturn || deliveries?.length ? 'The board shows the settings for the planned transfers just before the joint turn.'
                  : 'Before the joint turn, one selected activity in each panel matched the current material.';
              return { events: [], resolutionCompletion: { frameIndex: null, bounds }, reviewEvidence };
            }
          }
        }
        return { events: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const { local, symbols } = proposal;
      if (proposal.workshopAction) {
        const matched = observedWorkshop(proposal, second), isEdit = !!proposal.workshopAction.edit;
        const { workshopTurn, ...base } = local;
        const recovered = !matched && !isEdit && before.frame_hash !== after.frame_hash && local.workshop && local.lattices
          ? measurePanelService(second, local.symbols, local.lattices, true) as Scene | null : null;
        const canReplan = recovered && local.workshop && measureWorkshopState(second, recovered, local.workshop);
        state = { ...base, attempts: [...local.attempts, proposal.attempt], evidence: [...local.evidence.slice(-4), after.observation_ref],
          stopped: !matched && !canReplan, ...(matched && isEdit && workshopTurn ? { workshopTurn, verifiedEditRef: after.observation_ref } : {}) };
        if (!matched) return { events: [] };
        const edit = proposal.workshopAction.edit;
        const palette = before.palette ?? [], workshop = local.workshop;
        const measuredPanels = workshop && measurePanelService(second, symbols, local.lattices, true) as Scene | null;
        const measured = workshop && measuredPanels && measureWorkshopState(second, measuredPanels, workshop);
        const result = measured ? { resolutionObservation: { schema: 'sic.workshop-return.v1',
          beforeRef: before.observation_ref, afterRef: after.observation_ref, completed: null, measured } } : {};
        if (!edit && workshop && measured) return { events: [], ...result, reviewEvidence: describeWorkshopStock(workshop, measured, palette, false) };
        if (!edit) return { events: [] };
        const { x, y } = command.data;
        const position = x !== undefined && y !== undefined ? ` at row ${y + 1}, column ${x + 1}` : '';
        const selected = edit.pause ? 'The worker now has no activity selected'
          : `The ${edit.col === 0 ? 'reserved material' : 'planned activity setting'} is selected${position}`;
        const job = workshopTurn?.jobs[edit.panel];
        if (workshop && job && edit.col === 0) {
          const { count, material, room } = workshopReservation(workshop, proposal.workshopAction.expected, edit.panel, job, palette);
          return { events: [], ...result, reviewEvidence: `Panel ${edit.panel + 1} selects ${material} material${position}. ${count} ${material} ${count === 1 ? 'piece remains' : 'pieces remain'} in ${room} before the turn runs.` };
        }
        if (workshop && job && !edit.pause && x !== undefined && y !== undefined) {
          const stock = proposal.workshopAction.expected;
          const room = workshop.rooms[stock.workers[edit.panel]!]!;
          const panel = measurePanelService(second, symbols, local.lattices, true)?.panels[edit.panel] as Panel | undefined;
          const control = panel?.cells.find(cell => cell.row === edit.row && cell.col === edit.col);
          const focus = control ? [{ label: `Panel ${edit.panel + 1} selected setting`, box: control.bbox }] : [];
          if (job.kind === 'burn') {
            const [left, top] = room.furnace;
            const side = workshop.unit;
            focus.push({ label: 'Receiver still ready for the prepared turn', box: [left, top, left + side - 1, top + side - 1] });
          }
          const proof = observedTrackedRegions(frames ?? [], second, focus);
          return { events: [], ...result, reviewEvidence: `Panel ${edit.panel + 1} selects the planned setting${position}. ${workshopJob(workshop, stock, edit.panel, job, palette)} Stock stays in place until the turn runs.`,
            ...(proof ? { resolutionAnimation: proof } : {}) };
        }
        return { events: [], ...result, reviewEvidence: `${selected}. The stock, worker locations and station readiness stayed the same.` };
      }
      const chainRequested = !!(proposal.chainEdit || proposal.chainReturn);
      const chainScene = chainRequested ? observedChain(proposal, second) : null;
      const chainVerified = chainRequested ? chainScene !== null : null;
      const verifiedEdit = proposal.chainEdit ? !!chainVerified : !!proposal.expected && measuredMatch(proposal, second);
      const application = proposal.deliveries || proposal.outputs ? observedApplication(proposal, second) : null;
      state = { ...local, symbols, attempts: [...local.attempts, proposal.attempt],
        ...(verifiedEdit ? proposal.destinationEdit ? { verifiedTransferEditRef: after.observation_ref } : { verifiedEditRef: after.observation_ref } : {}),
        ...(application && proposal.transport ? { transport: proposal.transport,
          transportProof: [before.observation_ref, after.observation_ref] as [string, string] } : {}),
        stopped: chainVerified !== null ? !chainVerified : proposal.expected ? !verifiedEdit
          : application !== null ? !application : before.frame_hash === after.frame_hash,
        evidence: [...local.evidence.slice(-4), after.observation_ref] };
      if (chainScene && proposal.chainReturn) {
        const measured = measuredServiceChain(chainScene);
        const proof = observedTrackedRegions(frames ?? [], second, chainScene.panels.map((panel, i) => ({ label: `Panel ${i + 1}`, box: panel.bbox })));
        return { events: [], reviewEvidence: describeChainState(measured ?? proposal.chainReturn, before.palette ?? [], false),
          ...(proof ? { resolutionAnimation: proof } : {}) };
      }
      const { x, y } = command.data;
      if ((proposal.expected || proposal.chainEdit) && x !== undefined && y !== undefined) {
        const setting = proposal.destinationEdit ? 'the receiving room' : 'the activity';
        const location = boardPixelLocation(x, y);
        if (verifiedEdit && proposal.destination) {
          const { panel, room } = proposal.destination;
          return { events: [], reviewEvidence: `Panel ${panel} now selects the ${colorName(room, before.palette ?? [])} room at ${location}. The other panels keep their measured settings.` };
        }
        return { events: [], reviewEvidence: verifiedEdit
          ? `The panel now selects ${setting} at ${location}. The other panels keep their measured settings.`
          : `The return did not confirm the selection of ${setting} at ${location} with the other panels unchanged.` };
      }
      if (application && proposal.deliveries)
        return { events: [], reviewEvidence: describeDeliveredMaterials(proposal.deliveries, before.palette ?? []) };
      if (proposal.outputs) {
        const prepared = measurePanelService(first, symbols) as Scene | null;
        if (prepared) {
          const returned = measurePanelService(second, symbols) as Scene | null;
          const measured = describePanelOutputReturn(proposal.outputs, prepared, returned, before.palette ?? []);
          const proof = observedTrackedRegions(frames ?? [], second, measured.focus);
          return { events: [], reviewEvidence: measured.text, ...(proof ? { resolutionAnimation: proof } : {}) };
        }
      }
      return { events: [] };
    },
    state: () => ({ state, retained }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      retained = structuredClone((value.retained as LearnedSymbols | undefined) ?? null);
    },
  };
}
