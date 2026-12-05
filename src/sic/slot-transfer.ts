import { measureSlotLayout, readSlotState, type SlotState } from '../logos-engine/v6-slot-substitution.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { measurePortableSlotLayout, readPortableSlotState, type PortableSlotLayout, type SlotValue } from './portable-slot-call.ts';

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
type Move = { stage: Stage; command: NativeCommand; expected: SlotState<SlotValue> | null; source: NativeBox | null; destination: NativeBox | null; call?: true };
type Witness = Stage | `call:${Stage}`;
type State = { epoch: number; layout: Layout; evidence: string[]; stopped: boolean; confirmed?: readonly Witness[] };
type Proposal = NativeProposal & { local: State; move: Move; needId: string };
const sameState = (a: SlotState<SlotValue>, b: SlotState<SlotValue> | null) => b !== null && JSON.stringify(a) === JSON.stringify(b);
const readState = (rows: NativeRows, layout: Layout) => 'portable' in layout ? readPortableSlotState(rows, layout) : readSlotState(rows, layout);
export const measureVisibleSlotLayout = (observation: NativeObservation, rows: NativeRows): Layout | null =>
  (measureSlotLayout(observation, rows) as Layout | null) ?? measurePortableSlotLayout(observation, rows);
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

function transferOffer(layout: Layout, [available, contents, active]: SlotState<SlotValue>, submit: NativeCommand): Move | null {
  const missing = contents.flatMap((value, index) => value === layout.targets[index] ? [] : [index]);
  if (missing.some(index => contents[index] !== null)) return null;
  if (!missing.length) return { stage: 'submit_completed_sequence', command: submit, expected: null, source: null, destination: null };
  const values = 'portable' in layout ? layout.tokens.map(token => token.value) : layout.hues;
  const slot = active === null ? missing[0] : missing.find(index => layout.targets[index] === values[active]);
  if (slot === undefined) return null;
  const destination = layout.slots[slot]!;
  const call = typeof layout.targets[slot] === 'string' ? { call: true as const } : {};
  if (active !== null) return { stage: 'place_selected_token', command: click(destination), source: layout.inventory[active]!, destination, ...call,
    expected: [available.map((present, i) => present && i !== active), contents.map((value, i) => i === slot ? layout.targets[slot]! : value), null] };
  const sources = available.flatMap((present, index) => present && values[index] === layout.targets[slot] ? [index] : []);
  if (!sources.length || (!('portable' in layout) && sources.length !== 1)) return null;
  const source = sources[0]!, box = layout.inventory[source]!;
  return { stage: 'select_matching_token', command: click(box), source: box, destination, ...call, expected: [available, contents, source] };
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
      const layout = prior?.layout ?? measureVisibleSlotLayout(observation, rows);
      if (!layout) return null;
      const ref = observation.observation_ref;
      const local = prior ?? { epoch: observation.level_epoch, layout, evidence: [ref], stopped: false };
      const move = chooseVisibleSlotMove(rows, layout, buttons[0]!);
      if (!move) return null;
      const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(item => item !== ref)];
      const mode = execution?.reasoningMode ?? 'exploration';
      const repeated = local.confirmed?.includes(witness(move)) ?? false;
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = repeated ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const label = move.call ? (move.stage === 'select_matching_token' ? 'Select the token that links the secondary sequence'
        : 'Place the link where its expanded sequence fits the reference') : slotTransferStrategies[move.stage];
      const parent = 'G_official_completion';
      const goal = { kind: 'match_expanded_reference_sequence', scope: ref.split(':revision:', 1)[0]!, subjects: ['visible_slot_row'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_matching_every_slot' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `slot-transfer:${need.id}`, actions = [move.command];
      const address = move.stage === 'select_matching_token' ? move.source : move.stage === 'place_selected_token' ? move.destination : null;
      const pointBinding = address ? await ObservedInputDomain.makeLocusWitness(observation, rows, point(address), { reason: label, evidence }) : null;
      if (address && !pointBinding) return null;
      return { status: 'proposed', kind: slotTransferId, actions, local, move, needId: need.id,
        steps: [{ action: move.command, expected_after: null, ...(pointBinding ? { point_binding: pointBinding } : {}),
          ...(move.stage === 'submit_completed_sequence' ? { resolutionExplanation: {
            why: 'The filled slots now match the visible reference. The command submits that arrangement for the game to check.',
            expected: 'Check whether the game accepts the submitted sequence and advances the level.',
          } } : {}) }],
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
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'slot_transfer_bound' : 'slot_transfer_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const matched = proposal.move.expected ? sameState(proposal.move.expected, readState(second, proposal.local.layout)) : null;
      return { matched, seal_prefix: true, reason: matched === null ? 'submission_did_not_score'
        : matched ? 'slot_transfer_confirmed' : 'slot_transfer_contradicted' };
    },
    record(before, after, _command, first, second, proposal) {
      const { local, move } = proposal;
      let result: NativeRecordResult = { events: [] };
      if (after.levels_completed > before.levels_completed && move.stage === 'submit_completed_sequence') {
        const contents = readState(first, local.layout)?.[1];
        const { slots, targets } = local.layout;
        if (slots.length && contents?.length === targets.length && targets.every((value, index) => contents[index] === value)) {
          result = { events: [],
            reviewEvidence: `The sequence submitted to the game matched the reference in all ${slots.length} visible slots.`,
            resolutionCompletion: { frameIndex: null, bounds: encloseReturnRegions(slots[0]!, slots.slice(1)) } };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return result;
      const matched = !!move.expected && sameState(move.expected, readState(second, local.layout));
      const confirmed = matched ? [...new Set([...(local.confirmed ?? []), witness(move)])] : local.confirmed;
      state = { ...local, evidence: [local.evidence[0]!, ...local.evidence.slice(-2).filter(ref => ref !== local.evidence[0]), after.observation_ref],
        stopped: !matched, ...(confirmed ? { confirmed } : {}) };
      return result;
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
