import assert from 'node:assert/strict';
import test from 'node:test';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { approachPush, cursorMarkTest, relayFinish } from '../src/sic/choice-prepared-physical-step.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { newCursorMemory, recordCursorTrial, type CursorTrial } from '../src/sic/marked-cursor-selection.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { Experiment } from '../src/sic/preparation-experiments.ts';
import type { MechanismTrial } from '../src/sic/reconfigure-local-mechanism.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';

const previous = 'step:epoch:1:revision:3:frame:aaa', current = 'step:epoch:1:revision:4:frame:bbb';
const explain = (fields: Partial<Experiment>, index = 0) => {
  const t = { a: 'ACTION1', b: 'ACTION1', refs: [], ...fields } as Experiment;
  const before = structuredClone(t);
  const raw = preparedChoiceRationale(t, index, [current]);
  assert.deepEqual(t, before);
  const choice = captureChoiceRationale(raw, { sequence: 4, level: 1, stepIndex: index, observationRef: current });
  assert.ok(choice?.expected);
  return { why: resolutionSentence(choice.clause, [], choice)!, check: resolutionSentence(choice.expected, [], choice)!, choice };
};

const click = (): CursorTrial => ({
  source: { box: [1, 1, 3, 3], ink: 9 }, target: { box: [5, 3, 7, 5], ink: 9 },
  point: [6, 4], offsets: [[1, 0]], ink: 5, shape: 'cross', command: 'ACTION6:6,4', evidence: [], stage: 'select',
});

test('selection follows the mark at matching offsets, not the two centers or a count of changed pixels', () => {
  const t = click(), selected = explain({ phase: 'selectMarkedCursor', a: t.command, b: t.command, cursorTrial: t });
  assert.match(selected.why, /mark at pixel \(3, 2\) may identify the controlled piece/);
  assert.match(selected.why, /matching piece at pixel \(7, 5\)/);
  assert.match(selected.check, /leaves pixel \(3, 2\).*appears at pixel \(7, 4\)/);
  const board = (old: boolean, next: boolean) => {
    const rows = Array.from({ length: 8 }, () => Array(9).fill(9));
    if (old) rows[1]![2] = 5;
    if (next) rows[3]![6] = 5;
    return rows;
  };
  const b = { frame_hash: 'a', available_action_refs: ['ACTION1'] } as NativeObservation;
  const a = { ...b, frame_hash: 'b', observation_ref: current };
  const before = board(true, false), unrelated = board(true, false);
  unrelated[0]![0] = 5; unrelated[0]![1] = 5;
  for (const next of [unrelated, board(true, true), board(false, false)]) {
    const m = newCursorMemory();
    assert.equal(recordCursorTrial(m, b, a, before, next, t.command, t), 'cursor_mark_prediction_refuted');
    assert.equal(m.pending, undefined);
  }
  const m = newCursorMemory();
  assert.equal(recordCursorTrial(m, b, a, before, board(false, true), t.command, t), 'cursor_mark_transferred');
  const verify = explain({ phase: 'verifyMarkedCursor', cursorTrial: m.pending });
  assert.match(verify.why, /Use Up to check whether the control follows the mark/);
  assert.match(verify.check, /marked piece.*moves while the other piece stays in place/);
  assert.equal(cursorMarkTest(m.pending!, 0, 'ACTION1', [previous]), undefined);
  assert.equal(cursorMarkTest({ ...m.pending!, feedback: false }, 0, 'ACTION1', [current]), undefined);
});

test('an unmatched offset, a familiar click or a different command falls back to the existing branch', () => {
  const t = click();
  assert.equal(cursorMarkTest({ ...t, offsets: [[4, 1]] }, 0, t.command, [current]), undefined);
  assert.equal(cursorMarkTest({ ...t, evidence: [previous] }, 0, t.command, [current]), undefined);
  assert.equal(cursorMarkTest(t, 0, 'ACTION6:6,3', [current]), undefined);
});

function mechanism(): MechanismTrial {
  return {
    index: 0, cause: { tag: 'projected_access_limit', arrival: [12, 22], op: 'ACTION5' },
    plan: { basis: 'move_to_change_access', projectionBasis: 'fitted_symmetry', key: 'selected',
      rankBasis: { criterion: 'witnessed_preview_access', factors: { otherSurface: true } },
      placed: [10, 13], otherSurface: true, arrival: [12, 22], witnessRefs: [previous], steps: [
        { stage: 'move', op: 'ACTION1', p: [4, 16], to: [4, 12], c: [8, 13], placed: [8, 13] },
        { stage: 'move', op: 'ACTION4', p: [4, 12], to: [6, 12], c: [8, 13], placed: [8, 13] },
        { stage: 'write', op: 'ACTION4', p: [6, 12], to: [8, 12], c: [8, 13], placed: [10, 13] },
        { stage: 'read', op: 'ACTION5', p: [8, 12], to: [12, 22], c: [10, 13], placed: [10, 13] },
      ] },
    selection: { rank: 3.82495, rejectedBeforeSelection: 0, compared: [
      { key: 'selected', rank: 3.82495 }, { key: 'second', rank: 3.82495 }, { key: 'lower', rank: 3 },
    ] },
  } as MechanismTrial;
}

test('the current walking step is independent of the opening command, later push and projected arrival', () => {
  const t = mechanism(), read = () => explain({ phase: 'reconfigureMechanism', mechanism: t }, 1);
  const original = read();
  assert.match(original.why, /Use Right.*contact/);
  assert.match(original.why, /1 move remains before the push/);
  assert.match(original.why, /This push may move.*\(5, 7.5\).*\(6, 7.5\)/);
  assert.match(original.why, /may reach pixel \(7, 12\) outside the current region/);
  assert.match(original.why, /search order resolves the tie among 2 routes/i);
  assert.doesNotMatch(original.why, /3.82495|confirmed|Use Up/);
  assert.match(original.check, /cell at pixel \(4, 7\).*stays at pixel \(5, 7.5\)/);
  t.plan.steps[2]!.placed = t.plan.steps[3]!.c = t.plan.steps[3]!.placed = t.plan.placed = [12, 13];
  const alternate = read();
  assert.notEqual(alternate.why, original.why);
  assert.equal(alternate.check, original.check);
  assert.deepEqual((original.choice.facts.nextTest as { placed: number[] }).placed, [10, 13]);
});

test('only a last approach with measured cell dimensions tests entry of the center before a push', () => {
  const t = mechanism(), read = (i: number) => explain({ phase: 'reconfigureMechanism', mechanism: t }, i).check;
  assert.doesNotMatch(read(1), /center of/);
  t.plan.pitch = [2, 4];
  assert.doesNotMatch(read(0), /center of/);
  assert.match(read(1), /whether Right brings the center.*planned cell at pixel \(4, 7\).*stays at pixel \(5, 7.5\)/);
  assert.doesNotMatch(read(1), /push|contact|confirmed/);
  t.plan.pitch = [0, 4];
  assert.doesNotMatch(read(1), /center of/);
});

test('a broken chain, a different model or an unproven tie cannot justify the approach wording', () => {
  const t = mechanism();
  t.plan.steps[2]!.p = [4, 12];
  assert.equal(approachPush(t, 1), undefined);
  const outside = mechanism(); outside.plan.otherSurface = false;
  assert.equal(approachPush(outside, 1), undefined);
  const competing = mechanism(); competing.selection!.compared[1]!.rank = 5;
  assert.equal(approachPush(competing, 1), undefined);
  const different = mechanism(); different.plan.steps[3]!.c = [7, 4];
  assert.equal(approachPush(different, 1), undefined);
});

function relay(): FrontierContact {
  const steps = [
    { op: 'ACTION5', from: 12, to: 12, peerFrom: 31, peerTo: 5 },
    { op: 'ACTION4', from: 12, to: 13, peerFrom: 5, peerTo: 5 },
    { op: 'ACTION4', from: 13, to: 14, peerFrom: 5, peerTo: 5 },
  ];
  return { origin: [0, 0], pitch: [6, 6], relay: { witness: previous, transfer: 'ACTION5', plan: { design: { landing: 31, remote: 5, local: 14 }, steps } },
    project: { steps, site: 5, purpose: 'reach_goal' }, ref: current, priorContact: previous, width: 10, transform: 'ACTION5',
  } as FrontierContact;
}

test('transfer, intermediate walk and final approach preserve both goals without inferring a victory rule', () => {
  const contactProject = relay();
  const at = (i: number) => explain({ phase: 'investigateContactFrontier', contactProject }, i);
  const transfer = at(0), walk = at(1), finish = at(2);
  assert.match(transfer.why, /Space to transfer the other piece from row 4, column 2.*row 1, column 6/);
  assert.match(transfer.check, /other piece reaches row 1, column 6 while the controlled piece stays at row 2, column 3/);
  assert.match(walk.why, /approach the remaining mark at row 2, column 5/);
  assert.match(walk.check, /controlled piece reaches row 2, column 4/);
  assert.match(finish.why, /reach the remaining mark at row 2, column 5/);
  assert.match(finish.check, /other piece stays at row 1, column 6.*controlled piece reaches row 2, column 5/);
  assert.doesNotMatch(finish.why + finish.check, /score|win|completed|earlier level/);
  contactProject.relay!.plan.design.local = 17;
  assert.equal(relayFinish(contactProject, 2), undefined);
  assert.equal((finish.choice.facts.relay as { local: number }).local, 14);
});

test('a selection, a proposed peer move or a mismatched remote mark does not become a final walk', () => {
  const t = relay();
  t.relay!.plan.steps[2]!.peerFrom = 6;
  assert.equal(relayFinish(t, 2), undefined);
  assert.equal(relayFinish(t, 0), undefined);
  const select = relay(); select.relay!.plan.steps[1]!.select = true;
  assert.equal(relayFinish(select, 1), undefined);
  const wrong = relay(); wrong.project.site = 4;
  assert.equal(relayFinish(wrong, 2), undefined);
});

test('missing control, cargo or geometry evidence and competing assignments cannot establish the two placements', () => {
  for (const change of [
    (t: FrontierContact) => { t.priorContact = null; },
    (t: FrontierContact) => { t.relay!.witness = ''; },
    (t: FrontierContact) => { t.pitch = [0, 0]; },
    (t: FrontierContact) => { t.relay!.plan.design.local = t.relay!.plan.design.remote; },
    (t: FrontierContact) => { t.relay!.plan.steps[1]!.peerTo = 4; },
  ]) {
    const t = relay();
    change(t);
    assert.equal(relayFinish(t, 0), undefined);
  }
});
