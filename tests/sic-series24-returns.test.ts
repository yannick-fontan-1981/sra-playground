import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';
import { measureMarkedReturn, observedMarkedReturn } from '../src/sic/marked-collection-return.ts';
import { observedLinkedSupport } from '../src/sic/linked-support-return.ts';
import { markedProgramChoice } from '../src/sic/choice-marked-collection-step.ts';
import { observedProgramChoiceRationale } from '../src/sic/observed-program-continuation.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import type { ProgramChoice, ProgramWitness } from '../src/sic/observed-program-continuation.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

function joint(n: number) {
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
  const after = { ...before, observation_ref: packet.receipt.nativeCheck.observationRef };
  const measure = () => measureMarkedReturn(p, w, before, after, packet.before.frame, packet.after.frame, packet.after.frames);
  const c = { ...markedProgramChoice(p, observedProgramChoiceRationale(p, w, packet.evidence)), capturedAt: packet.capturedAt };
  const receipt = (facts: unknown) => ({ ...packet.receipt, nativeCheck: { ...packet.receipt.nativeCheck, observationFacts: facts } });
  const facts = measure();
  assert.ok(facts);
  splitNativeState(facts, 'measurement');
  assert.equal(observedMarkedReturn(c, receipt({ ...facts, positions: [] }), false), undefined);
  assert.equal(observedMarkedReturn(c, receipt({ ...facts, beforeRef: after.observation_ref }), false), undefined);
  const clause = observedMarkedReturn(c, receipt(facts), false);
  assert.ok(clause && isReasoningClause(clause));
  p.respondents!.push(p.respondents![0]!);
  assert.equal(measure(), undefined);
  p.respondents!.pop();
  p.respondents![0]!.targets[0]!.word.push(1);
  assert.equal(measure(), undefined);
  return renderSentence(clause);
}

test('A uniquely forecast run is checked against all stacks decoded in one frame', () => {
  assert.match(joint(16), /Frame \d+ showed the controlled stack at pixel \(31, 34\).*2 layers remained at pixel \(31, 18\).*3 layers remained at pixel \(55, 22\)/);
  assert.match(joint(26), /5 layers to 3 layers.*3 layers remained at pixel \(43, 16\)/);
});

function drop(last: boolean, initial: boolean, final: boolean) {
  const gate = [4, 2, 5, 2], a = [1, 6, 3, 6], b = [7, 6, 9, 6], use = [1, 0];
  const load = [1, 4, 3, 6], other = [7, 4, 9, 6], free = [10, 4, 12, 6];
  const frame = (open: boolean) => Array.from({ length: 8 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => y === 2 && x === 4 && !open ? 6 : 2));
  const boards = { before: frame(initial), after: frame(final) };
  const c = { criterion: 'openings.delegate_plate_to_load', capturedAt: { observationRef: 'first', level: 2, sequence: 12 },
    facts: { kind: 'drop', point: use, actor: [1, 4, 3, 5], command: 6, passage: gate, target: a, held: true, open: initial,
      needsLoad: last ? [a] : [a,b], occupied: last ? [b] : [], loads: last ? [other] : [free] } } as unknown as CapturedChoiceRationale;
  const facts = { schema: 'sic.support-return.v1', beforeRef: 'first', afterRef: 'last', plates: [a,b],
    actor: [1, 1, 3, 2], floor: 2, ink: 6, open: final, carried: false, cubes: [last ? other : free, load] };
  const check = { family: 'sic_link_openings', observationRef: 'last', matched: true,
    reason: last ? 'loads_hold_exit_passage_open' : 'load_holds_required_support', observationFacts: facts };
  const receipt = { command: 6, sequence: 13, clickPosition: use, fromLevel: 2, toLevel: 2, nativeCheck: check } as unknown as DirectionalReturn;
  const read = () => observedLinkedSupport(c, receipt, false, boards);
  const clause = read();
  assert.ok(clause && isReasoningClause(clause));
  boards.after[2]![4] = 8;
  assert.equal(read(), undefined);
  boards.after = frame(final);
  facts.cubes.pop();
  assert.equal(read(), undefined);
  return renderSentence(clause);
}

test('A load can maintain an already open passage, open it, or leave it closed', () => {
  assert.match(drop(false, false, false), /1 of 2 required plates was occupied.*stayed closed/);
  assert.match(drop(true, true, true), /plate at pixel \(9, 7\) stayed occupied.*Both required plates were occupied.*stayed open/);
  assert.match(drop(true, false, true), /passage at pixel \(5, 3\) opened/);
});

test('An unbound edit keeps its prior layer visible and does not name an unknown ink', () => {
  const evidence = ['measured', 'prior'];
  const p: ProgramChoice = { kind: 'compose_observed_program', region: [3, 18, 7, 20],
    action: { action_ref: 'ACTION6', data: { x: 5, y: 19 } }, word: [-1, 9],
    sceneMembers: [[1, 9, 3, 11]], display: { member_box: [1, 0, 3, 14], limit: 15, member_size: [3, 3] },
    actor: [12, 8, 14, 10], next: [13, 9], affected: [[21, 25, 24, 28]], forecast: null,
    contactTrial: { pending: true, palette: [9, 10], destination: [22, 9, 24, 11] } };
  const witness: ProgramWitness = { model: { moves: [], interaction: { label: 8 } }, epoch: 2, evidence };
  const read = () => renderSentence(markedProgramChoice(p, observedProgramChoiceRationale(p, witness, evidence)).expected!);
  assert.match(read(), /2 layers after the edit.*stays at pixel \(14, 10\).*layer at pixel \(3, 11\) stays visible/);
  p.contactTrial!.pending = false;
  p.word[0] = 10;
  assert.match(read(), /first instruction is/);
  delete p.contactTrial;
  p.actor = null;
  p.next = null;
  p.kind = 'remove_program_operator';
  p.sceneMembers = [p.region!];
  p.word = [];
  assert.match(read(), /last layer at pixel \(6, 20\) disappears/);
  p.kind = 'compose_observed_program';
  p.sceneMembers = [];
  p.word = [10];
  p.next = [13, 9];
  p.scheduled = [{ kind: 'execute', base: [13, 9], forecasts: [], before: [10], word: [10] }];
  assert.match(read(), /1 layer after the edit.*controlled stack appears at pixel \(14, 10\)/);
  p.scheduled[0]!.base = [5, 6];
  assert.doesNotMatch(read(), /controlled stack/);
});
