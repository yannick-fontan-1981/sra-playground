import { FrameGrid, measureConcentricFrames, type ConcentricFrame } from '../logos-engine/v5-concentric-frames.ts';
import { DiagramBoundExceeded, measureDiagramCandidate, measureDiagramRows, measureDiagramTransition } from '../logos-engine/v5-symbolic-diagrams.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { advanceSymbolTransaction, consolidateSymbolWorkspace, nextSymbolStep, rebindSymbolWorkspace, rememberSymbolExample,
  verifySymbolStep, type SymbolExamples, type SymbolStep, type SymbolTransaction, type SymbolWorkspaceEvidence } from './observed-symbol-transactions.ts';
import { chooseVisibleInstruction, visibleInstructionModule, visibleInstructionRules, type VisibleInstruction } from './visible-instruction-card.ts';
import { guidedSymbolChoiceFacts, transferredSymbolChoiceFacts, symbolContributionChoiceRationale } from './choice-symbol-contribution.ts';

export const symbolContributionId = 'sic_follow_and_verify_visible_instruction';
export const symbolContributionStrategies = {
  P02: navigationPrimitives.P02,
  P05: navigationPrimitives.P05,
  select_indicated_symbol: 'Test selection of the indicated symbol',
  load_indicated_operand: 'Test placing the selected symbol in the indicated operand',
  apply_indicated_transformation: 'Test the indicated operation on the loaded operands',
  deliver_matching_symbol: 'Test delivering the selected symbol to the matching request',
} as const;
type State = { epoch: number; count: number; evidence: string[]; appearance: number | null; stopped: boolean; confirmed?: VisibleInstruction[];
  examples?: SymbolExamples; learned?: SymbolWorkspaceEvidence; transaction?: SymbolTransaction };
type Transfer = { step: SymbolStep; transaction: SymbolTransaction; learned: SymbolWorkspaceEvidence };
type Proposal = NativeProposal & { strategy: VisibleInstruction; guide: NativeBox; appearance: number; needId: string; transfer?: Transfer };
const empty = (epoch = 0): State => ({ epoch, count: 0, evidence: [], appearance: null, stopped: false });
const freshLevel = (epoch: number, learned?: SymbolWorkspaceEvidence): State => ({ ...empty(epoch), ...(learned ? { learned } : {}) });
const frameBox = ({ left, top, right, bottom }: ConcentricFrame): NativeBox => [left, top, right, bottom];
const area = ({ left, top, right, bottom }: ConcentricFrame) => (right - left + 1) * (bottom - top + 1);
const atCenter = (frame: ConcentricFrame, x: number, y: number) => frame.center[0] === y && frame.center[1] === x;
const transferredInstructions: Record<SymbolStep['kind'], VisibleInstruction> = {
  select: 'select_indicated_symbol', load: 'load_indicated_operand', deliver: 'deliver_matching_symbol', transform: 'apply_indicated_transformation',
};
const transferLabels: Record<SymbolStep['kind'], string> = {
  select: 'Select a stocked symbol needed for the planned delivery',
  load: 'Place a reserved input in the verified operand slot',
  deliver: 'Fill the open request with the matching symbol',
  transform: 'Test the displayed recipe that supplies a missing symbol',
};

function explainSymbolChoice(strategy: VisibleInstruction, transfer: Transfer | null, palette: readonly string[], indicated?: number) {
  const value = transfer && colorName(transfer.step.value, palette);
  switch (strategy) {
    case 'select_indicated_symbol': return {
      why: transfer ? `${'recipe' in transfer.step.job ? 'The planned operation' : 'The open request'} needs the ${value} symbol currently in stock.`
        : `The guide points to ${indicated === undefined ? 'a solid symbol' : `the solid ${colorName(indicated, palette)} symbol`}. The workspace needs a selection before SIC can try using it.`,
      expected: 'Check whether a selection outline appears around the stocked symbol.',
    };
    case 'load_indicated_operand': return {
      why: transfer ? `The selected ${value} symbol is the next input shown by the recipe. Its operand slot is empty.`
        : 'The indicated position needs an input for the operation. A symbol is already selected, so SIC can test placing it there.',
      expected: 'Check whether the symbol appears in the operand slot and the selection outline goes away.',
    };
    case 'apply_indicated_transformation': return {
      why: transfer?.step.intermediate ? 'A later recipe needs the symbol this operation can produce. The loaded inputs match the diagram.'
        : 'The loaded inputs match those shown on one side of the diagram. Applying the operation tests the output shown on the other side.',
      expected: 'Compare the emptied input slots and the symbols returned to stock with the output side of the diagram.',
    };
    case 'deliver_matching_symbol': return {
      why: transfer ? `The selected ${value} symbol matches the open request, so it can be delivered without another operation.`
        : 'The selected symbol matches the hollow request shown by the guide, giving SIC a direct delivery to test.',
      expected: 'Look for the request to fill, then check whether the game advances.',
    };
  }
}

function observeWinningRequest(proposal: Proposal, first: NativeRows, frames: readonly NativeRows[]) {
  if (proposal.strategy !== 'deliver_matching_symbol') return { events: [] };
  const { transfer, guide, appearance } = proposal;
  const selected = measureConcentricFrames(new FrameGrid(first)).filter(frame => frame.maximum_equal_padding === 1 && frame.outer_value === appearance);
  if (selected.length !== 1) return { events: [] };
  const bounds = encloseReturnRegions(guide, [frameBox(selected[0]!)]);
  if (transfer?.step.kind === 'deliver') {
    const { step, transaction, learned } = transfer;
    const proof = observedCompletionFrame(frames, bounds, rows => rows[step.point[1]]?.[step.point[0]] === step.value
      && verifySymbolStep(step, transaction.workspace, first, rows, learned.selectionOutline) === 'request_filled');
    if (proof) return { events: [], resolutionCompletion: proof,
      reviewEvidence: 'The animation shows the requested symbol fill its matching place. The selection outline over stock disappears.' };
  }
  return { events: [], resolutionCompletion: { frameIndex: null, bounds },
    reviewEvidence: 'The board at submission shows the selected symbol alongside its matching request. The game accepted the delivery.' };
}

// Let other families consume the public return when this optional
// measurement has exceeded its own extraction budget.
function optionalDiagram<T>(measure: () => T): T | undefined {
  try {
    return measure();
  } catch (error) {
    if (error instanceof DiagramBoundExceeded) return undefined;
    throw error;
  }
}

function guideAt(frame: FrameGrid, observation: NativeObservation, appearance: number | null) {
  const diagrams = measureDiagramRows(frame);
  if (diagrams.length < 2 || !diagrams.some(row => row.left_values.length === 2)) return null;
  const frames = measureConcentricFrames(frame);
  const eligible = frames.filter(candidate => candidate.maximum_equal_padding > 1
    && (appearance === null || appearance === candidate.outer_value) && observation.entities.some(entity =>
    entity.id === candidate.outer_ref || (entity.palette_value === candidate.outer_value
      && entity.area === 2 * (candidate.right - candidate.left + candidate.bottom - candidate.top)
      && frameBox(candidate).every((value, i) => value === entity.bbox[i]))));
  if (!eligible.length) return null;
  const minimum = Math.min(...eligible.map(area));
  const small = eligible.filter(candidate => area(candidate) === minimum);
  const linked = small.filter(candidate => frames.some(other => other.outer_value === candidate.outer_value
    && other.maximum_equal_padding === 1));
  const choices = linked.length ? linked : small;
  return choices.length === 1 ? choices[0]! : null;
}

function isInstruction(value: unknown): value is VisibleInstruction {
  return typeof value === 'string' && Object.hasOwn(visibleInstructionRules, value);
}

export type SymbolAcquisition = { epoch: number; appearance: number | null; examples: SymbolExamples; learned?: SymbolWorkspaceEvidence };

export function acquireInstructionReturn(prior: SymbolAcquisition | undefined, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, first: NativeRows, second: NativeRows): SymbolAcquisition | undefined {
  if (command.action_ref !== 'ACTION6' || before.available_action_refs.some(ref => /^ACTION[1-5]$/.test(ref))
    || before.frame_hash === after.frame_hash) return prior;
  const { x, y } = command.data;
  if (x === undefined || y === undefined) return prior;
  const local = prior?.epoch === before.level_epoch ? prior : { epoch: before.level_epoch, appearance: null, examples: {} };
  const grid = new FrameGrid(first), guide = optionalDiagram(() => guideAt(grid, before, local.appearance));
  if (!guide || !atCenter(guide, x, y)) return prior;
  const facts = optionalDiagram(() => measureDiagramCandidate(grid, { point: guide.center }, guide.outer_value));
  if (!facts) return prior;
  const options: [VisibleInstruction, boolean][] = [
    ['select_indicated_symbol', facts.diagram_point_full_symbol_count === 1 && facts.diagram_tight_white_center_count === 0],
    ['load_indicated_operand', facts.diagram_point_equal_pair_center_count === 1 && facts.diagram_tight_white_center_count === 1],
    ['apply_indicated_transformation', facts.diagram_point_branch_value_square_count === 1 && facts.diagram_equal_pair_matches_left_group_count === 1],
    ['deliver_matching_symbol', facts.diagram_point_hollow_matches_tight_value_count === 1],
  ];
  const supported = options.filter(([strategy, eligible]) => eligible && (after.levels_completed > before.levels_completed
    ? strategy === 'deliver_matching_symbol'
    : optionalDiagram(() => observed({ strategy, actions: [command], appearance: guide.outer_value, guide: frameBox(guide) }, first, second))));
  if (supported.length !== 1) return prior;
  const examples = rememberSymbolExample(local.examples, supported[0]![0], [x, y], first, after.observation_ref);
  if (after.levels_completed > before.levels_completed) {
    const learned = consolidateSymbolWorkspace(examples, guide.outer_value);
    return learned ? { ...local, appearance: guide.outer_value, examples, learned } : prior;
  }
  return { ...local, appearance: guide.outer_value, examples };
}

export function projectRecalledInstruction(memory: SymbolAcquisition, observation: NativeObservation, rows: NativeRows, prior?: SymbolTransaction) {
  const { learned } = memory;
  if (!learned || memory.epoch !== observation.level_epoch - 1) return null;
  const grid = new FrameGrid(rows), transaction = prior ?? optionalDiagram(() => rebindSymbolWorkspace(grid, learned));
  const step = transaction && optionalDiagram(() => nextSymbolStep(grid, transaction, observation.observation_ref));
  return transaction && step ? { step, transaction, learned,
    rationale: symbolContributionChoiceRationale(transferredSymbolChoiceFacts(step, transaction),
      [observation.observation_ref, ...learned.proof]) } : null;
}

export function observeRecalledInstruction({ step, transaction, learned }: NonNullable<ReturnType<typeof projectRecalledInstruction>>,
  first: NativeRows, second: NativeRows) {
  const matched = !!verifySymbolStep(step, transaction.workspace, first, second, learned.selectionOutline);
  return { matched, transaction: matched ? advanceSymbolTransaction(transaction, step) : transaction };
}

export function createSicSymbolContribution(): NativeFamily<Proposal> {
  let state = empty();
  let chooseInstruction: NativeProgramHandle | undefined;
  let choosePrimitive: NativeProgramHandle | undefined;
  return {
    id: symbolContributionId,
    async attachPrograms(registry) {
      chooseInstruction = await registry.registerProgram(chooseVisibleInstruction, {}, await visibleInstructionModule());
      choosePrimitive = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')
        || observation.available_action_refs.some(ref => /^ACTION[1-5]$/.test(ref))) return null;
      const local = state.epoch === observation.level_epoch ? state : freshLevel(observation.level_epoch, state.learned);
      if (local.stopped || local.count >= 32) return null;
      const frame = new FrameGrid(rows), guide = local.transaction ? null : optionalDiagram(() => guideAt(frame, observation, local.appearance));
      const learned = local.learned;
      const transaction = guide || !learned ? null : local.transaction ?? optionalDiagram(() => rebindSymbolWorkspace(frame, learned));
      const step = transaction ? optionalDiagram(() => nextSymbolStep(frame, transaction, observation.observation_ref)) : null;
      const transfer = transaction && learned && step ? { transaction, learned, step } : null;
      if (!guide && !transfer) return null;
      const [x, y] = guide ? [guide.center[1], guide.center[0]] : transfer!.step.point;
      const focus = guide ? frameBox(guide) : transfer!.step.target;
      const appearance = guide?.outer_value ?? transfer!.learned.selectionOutline;
      const facts = guide ? optionalDiagram(() => measureDiagramCandidate(frame, { point: guide.center }, guide.outer_value)) : null;
      if (guide && !facts) return null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(transfer?.learned.proof ?? [])].filter(item => item !== ref))];
      const command = { action_ref: 'ACTION6', data: { x, y } };
      const transferred = transfer ? transferredInstructions[transfer.step.kind] : null;
      const situation = facts ? {
        selectable: facts.diagram_point_full_symbol_count === 1 && facts.diagram_tight_white_center_count === 0,
        operand: facts.diagram_point_equal_pair_center_count === 1 && facts.diagram_tight_white_center_count === 1,
        operation: facts.diagram_point_branch_value_square_count === 1 && facts.diagram_equal_pair_matches_left_group_count === 1,
        request: facts.diagram_point_hollow_matches_tight_value_count === 1,
      } : {
        selectable: transferred === 'select_indicated_symbol',
        operand: transferred === 'load_indicated_operand',
        operation: transferred === 'apply_indicated_transformation',
        request: transferred === 'deliver_matching_symbol',
      };
      const mode = execution?.reasoningMode ?? 'exploration';
      const instruction = await chooseInstruction?.run({ situation }, { signal: execution?.signal });
      const strategy = instruction?.result;
      if (!isInstruction(strategy) || !situation[visibleInstructionRules[strategy]]) return null;
      const repeated = transfer ? transfer.step.kind !== 'transform' : local.confirmed?.includes(strategy) ?? false;
      const primitiveSituation = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const primitive = repeated ? 'P02' : 'P05';
      const decision = await choosePrimitive?.run({ situation: primitiveSituation }, { signal: execution?.signal });
      if (!instruction || decision?.result !== primitive) return null;
      const label = transfer?.step.intermediate ? 'Test the recipe that supplies an intermediate input for the remaining requests'
        : transfer ? transferLabels[transfer.step.kind] : symbolContributionStrategies[strategy];
      const parent = 'G_official_completion';
      const goal = { kind: 'satisfy_visible_symbol_requests', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['visible_symbol_diagram_and_request'], parentObjective: parent, satisfactionContract: 'observe_official_progress_after_symbol_delivery' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `symbol-contribution:${need.id}`, actions = [command];
      const binding = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
      if (!binding) return null;
      return { status: 'proposed', kind: symbolContributionId, strategy, guide: focus, appearance,
        ...(transfer ? { transfer } : {}),
        actions, needId: need.id, steps: [{ action: command, expected_after: null, point_binding: binding,
          resolutionExplanation: { ...explainSymbolChoice(strategy, transfer, observation.palette ?? [], rows[y]?.[x]),
            choice: symbolContributionChoiceRationale(transfer
              ? transferredSymbolChoiceFacts(transfer.step, transfer.transaction)
              : guidedSymbolChoiceFacts(strategy, frame, [x, y], appearance, facts!, ref), evidence),
          } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: { ...primitiveSituation, instruction: strategy, instructionWorkflow: instruction.receipt.workflow,
            instructionHash: instruction.receipt.src_hash, instructionEdited: 'edited' in instruction.receipt && instruction.receipt.edited === true } },
        sicSituationCard: { strategy: primitive, need: 'Use the visible diagram to fill the symbol requests',
          mode, situation: label, agenda: [], evidence, guide: focus, triggerCard: instruction.receipt.workflow,
          ...(transfer ? { contributionTarget: transfer.step.intent } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy: primitive, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'symbol_contribution_bound' : 'symbol_contribution_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const confirmation = confirmedEffect(proposal, first, second);
      return { matched: confirmation !== null, seal_prefix: true, reason: confirmation ?? 'symbol_contribution_contradicted' };
    },
    record(before, after, _command, first, second, proposal, _index, frames) {
      const won = after.levels_completed > before.levels_completed;
      if (!won && (before.level_epoch !== after.level_epoch || before.state !== after.state)) return { events: [] };
      const local = state.epoch === before.level_epoch ? state : freshLevel(before.level_epoch, state.learned);
      let stock: NativeRecord | undefined;
      let diagramMatches: number | undefined;
      const confirmation = won ? 'official_boundary' : confirmedEffect(proposal, first, second,
        value => { stock = value; }, count => { diagramMatches = count; });
      const matched = confirmation !== null;
      const returned = () => {
        const completion = won ? observeWinningRequest(proposal, first, frames ?? []) : null;
        const result = completion ?? symbolReturn(proposal, confirmation, second, after.palette);
        const { x, y } = proposal.actions[0]!.data;
        if (!matched || x === undefined || y === undefined) return result;
        if (won && !completion?.resolutionCompletion) return result;
        const frameIndex = completion?.resolutionCompletion?.frameIndex ?? null;
        const board = won ? (frameIndex === null ? undefined : frames?.[frameIndex]) : second;
        return { ...result, resolutionObservation: {
          schema: 'sic.symbol-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
          instruction: proposal.strategy, target: [x, y], outline: proposal.appearance, confirmation, frameIndex,
          before: first[y]?.[x] ?? null, after: board?.[y]?.[x] ?? null, ...(stock ? { stock } : {}),
          ...(diagramMatches === undefined ? {} : { diagramMatches }) } };
      };
      if (proposal.transfer) {
        if (won) state = freshLevel(after.level_epoch, local.learned);
        else state = { ...local, count: local.count + 1, stopped: !matched, evidence: [...local.evidence.slice(-4), after.observation_ref],
          ...(matched ? { transaction: advanceSymbolTransaction(proposal.transfer.transaction, proposal.transfer.step) } : {}) };
        return returned();
      }
      const { x, y } = proposal.actions[0]!.data;
      const examples = matched ? rememberSymbolExample(local.examples ?? {}, proposal.strategy, [x!, y!], first, after.observation_ref) : local.examples;
      if (won) {
        const learned = consolidateSymbolWorkspace(examples ?? {}, proposal.appearance);
        state = freshLevel(after.level_epoch, learned ?? local.learned);
        return returned();
      }
      const confirmed = matched ? [...new Set([...(local.confirmed ?? []), proposal.strategy])] : local.confirmed;
      state = { ...local, count: local.count + 1, stopped: !matched, ...(confirmed ? { confirmed } : {}),
        appearance: proposal.appearance, evidence: [...local.evidence.slice(-4), after.observation_ref], ...(examples ? { examples } : {}) };
      return returned();
    },
    state: () => ({ ...state }),
    restore(value: NativeRecord) { state = structuredClone(value as State); },
  };
}

function symbolReturn(proposal: Proposal, confirmation: string | null, rows: NativeRows, palette: readonly string[] = []) {
  if (!confirmation) return { events: [] };
  const { x, y } = proposal.actions[0]!.data;
  const located = x !== undefined && y !== undefined;
  const value = located ? rows[y]?.[x] : undefined;
  const at = located ? `at row ${y + 1}, column ${x + 1}` : 'at the indicated position';
  const color = value === undefined ? 'a different color' : colorName(value, palette);
  const inputs = proposal.transfer ? 'The input slots cleared' : 'Both input positions changed together';
  const reviewEvidence = {
    select_indicated_symbol: `A selection outline appeared around the stocked symbol ${at}.`,
    load_indicated_operand: `The input slot ${at} now shows ${color}. The selection outline disappeared.`,
    apply_indicated_transformation: `${inputs}. The new symbols included the colors and quantities shown in the recipe.`,
    deliver_matching_symbol: `The matching request ${at} now shows ${color}. The selection outline disappeared.`,
  }[proposal.strategy];
  return { events: [], reviewEvidence };
}

function confirmedEffect(proposal: Proposal, first: NativeRows, second: NativeRows,
  read?: Parameters<typeof verifySymbolStep>[5], transition?: (matches: number) => void): string | null {
  const { transfer } = proposal;
  if (transfer) return verifySymbolStep(transfer.step, transfer.transaction.workspace, first, second, transfer.learned.selectionOutline, read);
  return optionalDiagram(() => observed(proposal, first, second, transition)) ? 'symbol_contribution_observed' : null;
}

function observed({ strategy, actions, appearance, guide }: Pick<Proposal, 'strategy' | 'actions' | 'appearance' | 'guide'>, first: NativeRows, second: NativeRows,
  transition?: (matches: number) => void): boolean {
  const after = new FrameGrid(second);
  const { x, y } = actions[0]!.data;
  const frames = measureConcentricFrames(after);
  const tight = frames.filter(frame => frame.outer_value === appearance && frame.maximum_equal_padding === 1);
  if (strategy === 'select_indicated_symbol') return tight.length === 1 && atCenter(tight[0]!, x!, y!);
  if (strategy === 'apply_indicated_transformation') {
    const matches = measureDiagramTransition(new FrameGrid(first), after);
    transition?.(matches);
    return matches > 0;
  }
  const value = second[y!]![x!]!;
  return tight.length === 0 && value !== first[y!]![x!] && !frames.some(frame =>
    frame.outer_value === appearance && frameBox(frame).every((coordinate, i) => coordinate === guide[i]));
}
