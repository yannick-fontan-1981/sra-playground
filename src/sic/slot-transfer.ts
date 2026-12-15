import { slotEffect,slotResult } from './slot-transaction.ts';
import { reuseTransaction,type Transaction,type TransactionReturn } from './inner-voice-transactions.ts';
import { slotReserve, slotTotals as totals } from './slot-reserves.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { phasePlan } from './decision-phases.ts';
import { tokenQuestions, tokenBalance, projectCompensation, assessCompensation } from './resource-questions.ts';
import { slotTransferRationale, type SlotTransferFacts } from './choice-slot-transfer-rationale.ts';
import { measureSlotLayout, readSlotState, type SlotState } from '../logos-engine/v6-slot-substitution.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { measurePortableSlotLayout, readPortableSlotState, type PortableSlotLayout, type SlotValue } from './portable-slot-call.ts';
import { colorName } from './contact-discoveries.ts';

export const slotTransferId = 'sic_verify_matching_slot_transfers';
export const slotTransferStrategies = {
  P02: navigationPrimitives.P02,
  P05: navigationPrimitives.P05,
  select_matching_token: 'Select a token that fits an empty slot',
  place_selected_token: 'Put the selected token into its matching slot',
  submit_completed_sequence: 'Submit the filled sequence',
} as const;
export type VisibleSlotLayout = { targets: number[]; slots: NativeBox[]; inventory: NativeBox[]; hues: number[]; word: number[]; neutral_borders: number[][] } | PortableSlotLayout;
type Layout = VisibleSlotLayout;
type Stage = 'select_matching_token' | 'place_selected_token' | 'submit_completed_sequence';
type Move = { stage: Stage; command: NativeCommand; expected: SlotState<SlotValue> | null; source: NativeBox | null; destination: NativeBox | null; call?: true; choiceFacts: SlotTransferFacts };
type Witness = Stage | `call:${Stage}`;
type State = { epoch: number; layout: Layout; evidence: string[]; stopped: boolean; results?:Partial<Record<Witness,TransactionReturn>>;
  receipts?: Partial<Record<Witness, string>>; reference?: readonly NativeBox[] };
type Proposal = NativeProposal & { operations:Transaction[]; schedule:Allocation[]; stock?:ReturnType<typeof slotReserve>; local: State; move: Move; needId: string; balance?: ReturnType<typeof projectCompensation>; resources: ReturnType<typeof tokenQuestions> };
const sameState = (a: SlotState<SlotValue>, b: SlotState<SlotValue> | null) => b !== null && JSON.stringify(a) === JSON.stringify(b);
const readState = (rows: NativeRows, layout: Layout) => 'portable' in layout ? readPortableSlotState(rows, layout) : readSlotState(rows, layout);
export const measureVisibleSlotLayout = (observation: NativeObservation, rows: NativeRows,
  referenceObserved?: (boxes: readonly NativeBox[]) => void): Layout | null =>
  (measureSlotLayout(observation, rows, referenceObserved) as Layout | null) ?? measurePortableSlotLayout(observation, rows, referenceObserved);
export const matchesVisibleSlotMove = (rows: NativeRows, layout: Layout, move: Move): boolean =>
  move.expected !== null && sameState(move.expected, readState(rows, layout));
export function chooseVisibleSlotMove(rows: NativeRows, layout: Layout, submit: NativeCommand): Move | null {
  const state = readState(rows, layout);
  return state ? transferOffer(layout, state, submit) : null;
}
const witness = (move: Move): Witness => move.call ? `call:${move.stage}` : move.stage;
const point = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const click = (box: NativeBox): NativeCommand => {
  const [x, y] = point(box);
  return { action_ref: 'ACTION6', data: { x, y } };
};

function targetSlot(layout: Layout, move: Move) {
  const index = move.destination ? layout.slots.findIndex(box => box.every((value, i) => value === move.destination![i])) : -1;
  return index >= 0 ? {
    label: `slot ${index + 1}`,
    value: layout.targets[index]!,
  } : undefined;
}

function explainSlotMove(move: Move, layout: Layout, palette: readonly string[]) {
  if (move.stage === 'submit_completed_sequence') return {
    why: `All ${layout.slots.length} positions match the reference. This command submits the completed arrangement.`,
    expected: 'Check whether the game accepts the submitted sequence and advances the level.',
  };
  const target = targetSlot(layout, move);
  if (!target) return;
  const match = typeof target.value === 'number'
    ? `The reference calls for ${colorName(target.value, palette)} in ${target.label}.`
    : `The sequence linked by this token matches the reference at ${target.label}.`;
  return move.stage === 'select_matching_token' ? {
    why: `${match} The matching token is still available for that empty position.`,
    expected: 'Check that the token becomes selected while the slots keep their contents.',
  } : {
    why: `${match} The selected token fits that empty position.`,
    expected: `Check that the token leaves the inventory and appears in ${target.label}.`,
  };
}

function transferOffer(layout: Layout, [available, contents, active]: SlotState<SlotValue>, submit: NativeCommand): Move | null {
  const missing = contents.flatMap((value, index) => value === layout.targets[index] ? [] : [index]);
  if (missing.some(index => contents[index] !== null)) return null;
  if (!missing.length) return { stage: 'submit_completed_sequence', command: submit, expected: null, source: null, destination: null,
    choiceFacts: { stage: 'submit_completed_sequence', contents, targets: layout.targets, active, available, submit: submit.action_ref } };
  const values = 'portable' in layout ? layout.tokens.map(token => token.value) : layout.hues;
  const slot = active === null ? missing[0] : missing.find(index => layout.targets[index] === values[active]);
  if (slot === undefined) return null;
  const destination = layout.slots[slot]!;
  const call = typeof layout.targets[slot] === 'string' ? { call: true as const } : {};
  if (active !== null) return { stage: 'place_selected_token', command: click(destination), source: layout.inventory[active]!, destination, ...call,
    choiceFacts: { stage: 'place_selected_token', contents, targets: layout.targets, active, available, slot, source: active, submit: submit.action_ref },
    expected: [available.map((present, i) => present && i !== active), contents.map((value, i) => i === slot ? layout.targets[slot]! : value), null] };
  const sources = available.flatMap((present, index) => present && values[index] === layout.targets[slot] ? [index] : []);
  if (!sources.length || (!('portable' in layout) && sources.length !== 1)) return null;
  const source = sources[0]!, box = layout.inventory[source]!;
  return { stage: 'select_matching_token', command: click(box), source: box, destination, ...call, expected: [available, contents, source],
    choiceFacts: { stage: 'select_matching_token', contents, targets: layout.targets, active, available, slot, source, matchingSources: sources, submit: submit.action_ref } };
}


type Allocation = { move: Move; before: SlotState<SlotValue>; balance?: ReturnType<typeof projectCompensation> };
function planAllocations(source: string, local: State, current: SlotState<SlotValue>, submit: NativeCommand,
  resources: ReturnType<typeof tokenQuestions>, remaining: number) {
  const { layout } = local;
  const values = 'portable' in layout ? layout.tokens.map(t => t.value) : layout.hues;
  const stock = slotReserve(source, resources, layout.targets, values, current, remaining);
  const schedule: Allocation[] = [];
  let before = current, placed = 0;

  for (let i = 0; i < Math.min(remaining, maximumCommittedActions); i++) {
    const move = transferOffer(layout, before, submit);
    if (!move) break;
    const known = !!local.receipts?.[witness(move)];
    if (i && (!known || !move.expected)) break;
    const placement = move.stage === 'place_selected_token';
    const balance = placement ? projectCompensation(source, resources, tokenBalance, totals(current), placed + 1) : undefined;
    if (i && placement && (!balance || !move.expected || assessCompensation(balance, totals(move.expected)) !== 'confirmed')) break;
    schedule.push({ move, before, ...(balance ? { balance } : {}) });
    if (!known || !move.expected || stock?.reserve.status !== 'covered') break;
    if (placement) placed++;
    before = move.expected;
  }
  return { schedule, stock };
}

export function createSicSlotTransfer(): NativeFamily<Proposal> {
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: slotTransferId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const buttons = inputs.filter(input => /^ACTION[1-5]$/.test(input.action_ref));
      if (buttons.length !== 1) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped) return null;
      let reference: readonly NativeBox[] | undefined;
      const layout = prior?.layout ?? measureVisibleSlotLayout(observation, rows, boxes => { reference = boxes; });
      if (!layout) return null;
      const ref = observation.observation_ref;
      const receipts:State['receipts']={};
      for(const key of Object.keys(prior?.results??{}) as Witness[]){
        const use=reuseTransaction(prior!.results![key]!,observation,key);
        if(use)receipts[key]=use;
      }
      const local: State = prior ? {...prior,receipts} : { epoch: observation.level_epoch, layout, evidence: [ref], stopped: false,
        ...(reference ? { reference } : {}) };
      const current = readState(rows, layout);
      if (!current) return null;
      const values = 'portable' in layout ? layout.tokens.map(token => token.value) : layout.hues;
      const resources = tokenQuestions(ref, layout.targets, values, current[0], current[1]);
      const { schedule, stock } = planAllocations(ref, local, current, buttons[0]!, resources, remaining);
      if (!schedule.length) return null;
      const { move, balance } = schedule[0]!;
      const proofRefs = schedule.flatMap(s => local.receipts?.[witness(s.move)] ?? []);
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...proofRefs].filter(item => item !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const repeated = !!local.receipts?.[witness(move)];
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = repeated ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const describe = (move: Move) => move.call ? (move.stage === 'select_matching_token' ? 'Select the token that links the secondary sequence'
        : 'Place the link where its expanded sequence fits the reference') : slotTransferStrategies[move.stage];
      const label = describe(move);
      const parent = 'G_official_completion';
      const goal = { kind: 'match_expanded_reference_sequence', scope: ref.split(':revision:', 1)[0]!, subjects: ['visible_slot_row'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_matching_every_slot' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `slot-transfer:${need.id}`, actions = schedule.map(s => s.move.command);
      const steps = [];
      for (const { move } of schedule) {
        const address = move.stage === 'select_matching_token' ? move.source : move.stage === 'place_selected_token' ? move.destination : null;
        const pointBinding = address ? await ObservedInputDomain.makeLocusWitness(observation, rows, point(address), { reason: describe(move), evidence }) : null;
        if (address && !pointBinding) return null;
        const resolutionExplanation = { ...explainSlotMove(move, layout, observation.palette ?? []),
          choice: slotTransferRationale({ ...move.choiceFacts, repeated: !!local.receipts?.[witness(move)],
            ...(stock?.reserve.status === 'covered' && move.expected ? { reserved: {
              missing: move.choiceFacts.contents.filter(v => v === null).length,
              stock: move.choiceFacts.available!.filter(Boolean).length,
              needed: move.choiceFacts.contents.filter((v, i) => v === null && layout.targets[i] === layout.targets[move.choiceFacts.slot!]).length,
              matching: move.choiceFacts.available!.filter((ok, i) => ok && values[i] === layout.targets[move.choiceFacts.slot!]).length,
            } } : {}),
            sourceBox: move.source, slotBox: move.destination, referenceBoxes: local.reference,
            expectedAvailable: move.expected?.[0], expectedContents: move.expected?.[1], expectedActive: move.expected?.[2] }, evidence) };
        steps.push({ action: move.command, expected_after: null, ...(pointBinding ? { point_binding: pointBinding } : {}),
          resolutionExplanation });
      }
      const phases = stock?.reserve.status === 'covered'
        ? phasePlan(slotTransferId, ref, ref, [ref, ...proofRefs], actions, schedule.map((s, i) => {
          const selected = s.move.stage === 'select_matching_token';
          const deposit = selected ? schedule[i + 1] : s;
          if (!deposit?.balance) return null;
          const { source, slot } = deposit.move.choiceFacts;
          return { rules: ['C04','C18'], phase: selected ? 'selection' : 'intervention',
            question: JSON.stringify({ source, slot, expected: deposit.balance.expected }) };
        })) : undefined;
      const operations=schedule.map(({move,before},i)=>slotEffect(observation,i,witness(move),move,before));
      return { status: 'proposed', kind: slotTransferId, actions, local, move, resources, schedule, operations, ...(stock ? { stock } : {}),
        ...(phases ? { phasePlan: phases } : {}),
        ...(balance && move.stage === 'place_selected_token' ? { balance } : {}), needId: need.id, steps,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
        sicSituationCard: { strategy, need: 'Fill the visible slots to match the reference sequence', mode,
          situation: label, agenda: [], evidence, source: move.source, destination: move.destination, triggerCard: decision.receipt.workflow },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const step = proposal.schedule[index];
      const admitted = !!step && (index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : proposal.binding?.level_epoch === observation.level_epoch && proposal.stock?.reserve.status === 'covered'
          && sameState(step.before, readState(packet.frame_rows, proposal.local.layout)));
      return { admitted, reason: admitted ? 'slot_transfer_bound' : 'slot_transfer_changed' };
    },
    after(proposal, index, before, after, first, second) {
      const {move,balance} = proposal.schedule[index]!;
      const contract=proposal.operations?.[index];
      const boundary=after.levels_completed > before.levels_completed;
      const observed = move.expected && !boundary ? readState(second, proposal.local.layout) : null;
      const transaction=contract?slotResult(contract,before,after,index,move.command,readState(first,proposal.local.layout),observed):undefined;
      const evidence=transaction?{resolutionObservation:{transaction}}:{};
      if (boundary) return { ...evidence,matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const matched = move.expected ? sameState(move.expected, observed) && (!contract||!!transaction?.complete) : null;
      if (balance && observed && assessCompensation(balance, totals(observed)) === 'contradicted')
        return { ...evidence,matched: false, seal_prefix: true, reason: 'slot_balance_contradicted' };
      return { ...evidence,matched, seal_prefix: !matched || index + 1 === proposal.schedule.length, reason: matched === null ? 'submission_did_not_score'
        : matched ? 'slot_transfer_confirmed' : 'slot_transfer_contradicted' };
    },
    record(before, after, _command, first, second, proposal, index) {
      const { move } = proposal.schedule[index]!;
      const local = index > 0 && state?.epoch === before.level_epoch ? state : proposal.local;
      let result: NativeRecordResult = { events: [] };
      if (after.levels_completed > before.levels_completed && move.stage === 'submit_completed_sequence') {
        const contents = readState(first, local.layout)?.[1];
        const { slots, targets } = local.layout;
        if (slots.length && contents?.length === targets.length && targets.every((value, index) => contents[index] === value)) {
          result = { events: [],
            reviewEvidence: `The sequence submitted to the game matched the reference in all ${slots.length} visible slots.`,
            resolutionCompletion: { frameIndex: null, bounds: encloseReturnRegions(slots[0]!, [...slots.slice(1), ...(local.reference ?? [])]) } };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return result;
      const returned=readState(second,local.layout);
      const contract=proposal.operations?.[index];
      const verified=contract&&slotResult(contract,before,after,index,_command,readState(first,local.layout),returned);
      const matched = !!move.expected && sameState(move.expected,returned)&&!!verified?.complete;
      const {receipts:_,...prior}=local;
      state = { ...prior, ...(matched ? { results: { ...local.results, [witness(move)]:verified } } : {}),
        evidence: [local.evidence[0]!, ...local.evidence.slice(-2).filter(ref => ref !== local.evidence[0]), after.observation_ref],
        stopped: !matched };
      const target = matched ? targetSlot(local.layout, move) : undefined;
      if (target) return { events: [], reviewEvidence: move.stage === 'select_matching_token'
        ? 'The matching token became selected. The slots kept their contents.'
        : `The token left the inventory and ${target.label} gained the required value.` };
      return result;
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
