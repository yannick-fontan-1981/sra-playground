import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { materialStepChoice } from '../src/sic/choice-material-step.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { mergeDemandChoice } from '../src/sic/choice-motion-rationales.ts';
import { observedMaterialReturn } from '../src/sic/material-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const center = ([l, t, r, b]: number[]) => [(l + r) / 2, (t + b) / 2];
// Restore the selected inputs from the frozen pre-click proposal. No
// returned pixel, prediction verdict or legacy phrase participates here.
function sample(n: number) {
  const x = JSON.parse(gunzipSync(readFileSync(
    'docs/diagnostics/sic-clarity-lot-3/evidence-8618ee/SU15/action-' + n + '.json.gz')).toString());
  const f = x.facts, card = x.proposal.sicSituationCard;
  const point = [x.command.data.x, x.command.data.y] as const;
  const member = (box: number[]) => f.before.find((p: { box: number[] }) => String(p.box) === String(box)) ?? null;
  const actor = member(card.actor);
  const partner = f.selection.protected?.find((p: { ink: number }) => p.ink === actor.ink);
  const index = f.before.indexOf(actor);
  const raw = f.variant === 'single' ? materialStepChoice(f, x.evidence,
    { point, first: actor, second: member(card.partner), receiver: card.receptor })
    : mergeDemandChoice({ ...f, selection: { ...f.selection, point, target: f.variant === 'joint'
      ? f.projected.slice(index * 2, index * 2 + 2) : center(card.receptor ?? partner.box) } }, x.evidence);
  splitNativeState(raw, 'choice');
  const choice = captureChoiceRationale(raw, x.capturedAt);
  assert.ok(choice);
  const boards = { before: x.before.frame, after: x.after.frame, frames: x.after.frames };
  const finding = () => observedMaterialReturn(choice, x.receipt, !!x.completed, boards);
  return { x, choice, boards, finding };
}

function read(n: number) {
  const { x, choice, finding } = sample(n);
  const observed = finding();
  assert.ok(observed && isReasoningClause(observed), 'missing finding ' + n);
  return { why: renderSentence(choice.clause, x.palette), expected: choice.expected && renderSentence(choice.expected, x.palette),
    observed: renderSentence(observed, x.palette) };
}

test('first trial, later reuse and oblique gaps preserve the measured precision without leaking the output', () => {
  const first = read(8);
  assert.match(first.why, /2.8 pixels.*11 pixels.*test a merge/);
  assert.doesNotMatch(first.why + first.expected, /magenta/);
  assert.match(first.expected!, /cyan squares at pixel \(50, 55\).*\(48, 57\).*larger square/);
  assert.match(first.observed, /formed a magenta square.*2 pixels at pixel \(49, 56\)/);
  assert.match(read(9).why, /Action 8 combined.*2.8 pixels/);
  assert.match(read(14).why, /4.5 pixels/);
  assert.match(read(15).why, /5 pixels/);
});

test('an approach may move only one square, or complete a merge on the same click', () => {
  for (const n of [10, 11, 12, 16, 18]) {
    const r = read(n);
    assert.match(r.expected!, /gap narrows/);
    assert.match(r.observed, /moved from pixel.*other square remained.*gap narrowed from .* pixels to .* pixels/);
    assert.doesNotMatch(r.observed, /formed/);
  }
  for (const n of [13, 17, 19]) {
    const r = read(n);
    assert.match(r.expected!, /gap narrows/);
    assert.doesNotMatch(r.expected!, /form/);
    assert.match(r.observed, /predicted a smaller gap, but .* formed/);
    assert.match(r.observed, n === 19 ? /yellow square.*matched the required color/ : /purple square.*requires a yellow square/);
  }
});

test('the delivery uses center distances and the first full arrival before the level changed', () => {
  assert.match(read(20).observed, /25.7 pixels to 18.6 pixels/);
  assert.match(read(21).observed, /18.6 pixels to 11 pixels/);
  assert.match(read(22).observed, /Frame 3.*yellow square.*4 pixels.*in the receiver at pixel \(34, 28\).*completed level 2/);
  const nextBoard = sample(22);
  nextBoard.boards.frames.fill(nextBoard.boards.after);
  assert.equal(nextBoard.finding(), undefined);
});

test('separate square, intermediate masks and final request with concurrent changes', () => {
  assert.match(read(110).observed, /magenta squares.*formed a purple square.*matched the purple sample/);
  assert.match(read(111).observed, /center of the receiver.*5.4 pixels to 0 pixels/);
  assert.match(read(112).observed, /pink patterns.*1 green pattern.*requires a brown pattern/);
  assert.match(read(113).observed, /20.2 pixels to 6.3 pixels.*red square.*disappeared.*orange square.*appeared/);
  assert.match(read(114).observed, /pink patterns.*2 green patterns/);
  for (const n of [115, 116, 117]) assert.match(read(n).observed, /green patterns.*gap narrowed/);
  assert.match(read(118).observed, /green patterns.*formed a brown pattern.*matched the request.*Both squares remained visible/);
  const wrongMask = sample(118);
  wrongMask.boards.after[47][40] = wrongMask.boards.frames.at(-1)[47][40] = 5;
  assert.equal(wrongMask.finding(), undefined);
});

test('the final return counts centers separately from the area inside a shared receiver box', () => {
  assert.match(read(119).observed, /1 of 3 centers/);
  assert.match(read(120).observed, /1 of 3 centers/);
  assert.match(read(121).observed, /2 of 3 centers/);
  assert.match(read(122).observed, /Frame 2.*all 3 centers.*shared.*15 of 25 pixels.*orange square.*unconfirmed.*completed level 9/);
});

test('foreign fingerprints, altered clicks, missing proofs and a retained input cannot supply a result', () => {
  for (const n of [8, 13, 22, 110, 112, 119, 122]) {
    const foreign = sample(n), adjacent = sample(n), missing = sample(n);
    foreign.x.receipt.nativeCheck.boardFingerprint = 'foreign';
    adjacent.x.receipt.clickPosition[0] += 1;
    missing.boards.frames.pop();
    for (const x of [foreign, adjacent, missing]) assert.equal(x.finding(), undefined);
  }
  const retained = sample(8);
  retained.boards.after[54][49] = retained.boards.frames.at(-1)[54][49] = 10;
  assert.equal(retained.finding(), undefined);
});
