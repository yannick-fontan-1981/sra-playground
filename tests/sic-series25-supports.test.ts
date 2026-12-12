import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';
import { measureMarkedReturn, observedMarkedReturn } from '../src/sic/marked-collection-return.ts';
import { observedLinkedSupport } from '../src/sic/linked-support-return.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import type { ProgramChoice, ProgramWitness } from '../src/sic/observed-program-continuation.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

// Recompose archived returns only. The completion witness is an anchor,
// never a substitute for a decoded arrangement on the original board.
function measured(n: number, proofIndex?: number) {
  const packet = JSON.parse(gunzipSync(readFileSync(
    'docs/diagnostics/sic-clarity-lot-3/evidence-7aa72b/STCK/action-' + n + '.json.gz')).toString());
  const model = { layer: { step: [0, 1], shape: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] },
    editor_geometry: { member_column: [0, 0, 10, 63], footer: [0, 53, 63, 63],
      controls: [7, 8, 9, 10, 11, 14].map(color => ({ color })) }, moves: [], interaction: { label: 8 } };
  const w: ProgramWitness = { model, epoch: packet.level, evidence: packet.evidence };
  const card = packet.proposal.sicSituationCard;
  const p: ProgramChoice = { kind: packet.facts.kind, actor: card.actor, sceneMembers: card.members, affected: card.affected,
    display: { member_box: [1, 0, 8, 53], member_size: [8, 5], limit: 54 }, region: null, word: packet.facts.word,
    forecast: null, next: null, respondents: packet.proposal.steps[0].expected_after, action: { action_ref: 'ACTION5', data: {} } };
  const before = { state: 'NOT_FINISHED', level_epoch: packet.level, observation_ref: packet.capturedAt.observationRef,
    levels_completed: packet.level - 1 } as NativeObservation;
  const won = !!packet.completed;
  const after = { ...before, observation_ref: packet.receipt.nativeCheck.observationRef,
    levels_completed: before.levels_completed + Number(won) };
  const frames = packet.after.frames;
  const measure = (index?: number) =>
    measureMarkedReturn(p, w, before, after, packet.before.frame, packet.after.frame, frames, index);
  const turn = p.respondents![0]!;
  const choice = { ...packet.choice, capturedAt: packet.capturedAt, facts: { ...packet.facts,
    next: turn.base, respondentForecasts: 1, affectedStacks: card.affected.length,
    positions: turn.targets.map(t => ({ base: t.base, layers: t.word.length })) } };
  const render = (observationFacts: unknown) => observedMarkedReturn(choice, { ...packet.receipt,
    nativeCheck: { ...packet.receipt.nativeCheck, observationFacts } }, won);
  const facts = measure(proofIndex);
  assert.ok(facts);
  splitNativeState(facts, 'measurement');
  const clause = render(facts);
  assert.ok(clause && isReasoningClause(clause));
  assert.equal(render({ ...facts, afterRef: before.observation_ref }), undefined);
  if (won) {
    assert.equal(measure(), undefined);
    assert.equal(measure(frames.length - 1), undefined);
    assert.equal(render({ ...facts, clearFrom: facts.lastFrame }), undefined);
  } else assert.equal(render({ ...facts, vacated: turn.base }), undefined);
  return renderSentence(clause);
}

test('a vacated base is distinct from losing all the layers', () => {
  assert.match(measured(38), /No stack remained at pixel \(49, 30\).*10 layers at pixel \(37, 28\)/);
});

test('a forecast and a flash cannot prove disappearance on their own', () => {
  assert.match(measured(28, 19), /3 layers at pixel \(39, 14\).*1 layer at pixel \(39, 14\).*No other stack remained visible.*completed level 3/);
  assert.match(measured(39, 8), /Frame 39 showed 10 layers at pixel \(29, 28\).*controlled stack at pixel \(49, 30\).*No other stack remained visible from frame 42 to frame 47.*completed level 5/);
});

function packet(criterion: string, facts: Record<string, unknown>, reason: string, observationFacts?: Record<string, unknown>) {
  const c = { criterion: 'openings.' + criterion, capturedAt: { observationRef: 'first', level: 1, sequence: 2 },
    facts } as unknown as CapturedChoiceRationale;
  const receipt = { command: facts.command, sequence: 3, fromLevel: 1, toLevel: 1, nativeCheck: {
    family: 'sic_link_openings', observationRef: 'last', matched: true, reason,
    observationFacts: observationFacts && { schema: 'sic.support-return.v1', beforeRef: 'first', afterRef: 'last',
      carried: false, floor: 2, ink: 6, ...observationFacts } } } as unknown as DirectionalReturn;
  return (boards: { before: number[][]; after: number[][] }) => {
    const result = observedLinkedSupport(c, receipt, false, boards);
    if (!result) return;
    assert.ok(isReasoningClause(result));
    return renderSentence(result);
  };
}
const field = () => Array.from({ length: 10 }, () => Array<number>(16).fill(2));

test('masked doorway pixels do not certify that the passage stayed open', () => {
  const plates = [[2, 7, 4, 7]];
  const read = packet('leave_occupied_supports_for_exit', { actor: [5, 4, 6, 5], command: 4, target: [12, 3, 13, 6],
    kind: 'supported_exit', passage: [9, 5, 10, 5], passageOpen: true, plates, occupied: [true] },
  'support_route_progress_observed', { actor: [8, 4, 9, 5], cubes: [[2, 5, 4, 7]], plates, open: true });
  const boards = { before: field(), after: field() };
  boards.after[5]![9] = 7;
  assert.match(read(boards)!, /stayed occupied.*overlapped the passage.*opening was unconfirmed/);
  boards.after[5]![10] = 7;
  assert.equal(read(boards), undefined);
  boards.after[5]![10] = 2;
  boards.after[5]![9] = 2;
  assert.match(read(boards)!, /stayed open/);
});

test('a unique settling piece and unchanged loads are required together', () => {
  const room = [9, 1, 14, 7];
  const read = packet('settle_before_approach', { actor: [3, 2, 4, 2], command: 2, target: room, kind: 'settle',
    held: false, rooms: [[1, 1, 7, 7], room], occupied: [[5, 7, 7, 7]], loads: [[5, 7, 6, 7], [10, 6, 11, 6]] },
  'fall_progress_observed');
  const boards = { before: field(), after: field() };
  for (const board of [boards.before, boards.after]) { board[7]![5] = 4; board[6]![10] = 4; }
  boards.before[2]!.splice(3, 2, 5, 3);
  boards.after[4]!.splice(2, 2, 5, 3);
  assert.match(read(boards)!, /moved from pixel \(4, 3\) to pixel \(3, 5\).*stayed occupied.*free load stayed/);
  boards.after[3]!.splice(3, 2, 5, 3);
  assert.equal(read(boards), undefined);
  boards.after[3]!.splice(3, 2, 2, 2);
  boards.after[7]![5] = 2;
  assert.equal(read(boards), undefined);
});
