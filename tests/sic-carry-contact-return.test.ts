import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { observedCarryContact } from '../src/sic/carry-contact-return.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function sample(n = 139) {
  const path = '../docs/diagnostics/sic-clarity-lot-3/evidence-8618ee/SS05/action-' + n + '.json.gz';
  const p = JSON.parse(gunzipSync(readFileSync(new URL(path, import.meta.url))).toString());
  const boards = { before: p.before.frame, after: p.after.frame, frames: p.after.frames };
  const { choice, receipt } = p;
  const read = () => observedCarryContact(choice, receipt, p.completed, boards);
  const text = () => {
    const clause = read();
    assert.ok(clause && isReasoningClause(clause));
    const plan: any = { family: p.family, resolutionEvidence: { choice } };
    const rendered = projectResolutionReasoning(receipt, plan, p.completed, boards)!;
    assert.ok(rendered.findingCoversObservation);
    assert.deepEqual(rendered.finding, clause);
    return renderSentence(clause, p.palette);
  };
  const settle = (rows: number[][]) => {
    boards.after = structuredClone(rows);
    boards.frames[boards.frames.length - 1] = boards.after;
  };
  return { p, boards, choice, receipt, read, text, settle };
}

test('the approach tracks both pieces without claiming the contact or its effect', () => {
  const first = sample(108);
  assert.match(first.text(), /from row 8, column 5 to row 8, column 6.*stayed at row 11, column 16/);
  const t = sample(138);
  assert.match(t.text(), /outline reached row 10, column 16.*from row 9, column 16 to row 8, column 16.*stayed at row 7, column 15/);
  assert.doesNotMatch(t.text(), /touch|disappear/);
  assert.equal(sample(140).read(), undefined);
});

test('an archived interaction distinguishes the observed contact frame from the later loss of both patterns', () => {
  const t = sample();
  assert.match(t.text(), /outline reached row 9, column 16.*from row 8, column 16 to row 7, column 16/);
  assert.match(t.text(), /matching patterns touched in frame 3 at row 7, column 15 and row 7, column 16/);
  assert.match(t.text(), /Both patterns disappeared from these cells by frame 8/);
  assert.doesNotMatch(t.text(), /destroy|merge|81 pixels|exit|win/);
  t.boards.frames.splice(1, 0, structuredClone(t.boards.frames[0]));
  t.receipt.frameCount++;
  assert.match(t.text(), /touched in frame 4.*by frame 9/);
});

test('a successful check can mean that the two patterns touched and remained distinct', () => {
  const t = sample();
  t.settle(t.boards.frames[2]);
  assert.equal(t.receipt.nativeCheck.matched, true);
  assert.equal(t.read(), undefined);
  const one = sample();
  const after = structuredClone(one.boards.after);
  for (let y = 20; y < 23; y++) for (let x = 44; x < 47; x++) after[y][x] = one.boards.frames[2][y][x];
  one.settle(after);
  assert.equal(one.read(), undefined);
  const moved = sample();
  const elsewhere = structuredClone(moved.boards.after);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) elsewhere[12 + y][10 + x] = moved.boards.frames[2][20 + y][44 + x];
  moved.settle(elsewhere);
  assert.equal(moved.read(), undefined);
});

test('an interrupted motion, missing contact, wrong witness or reset does not prove disappearance', () => {
  for (const alter of [
    (t: ReturnType<typeof sample>) => { t.boards.frames[0][22][47] ^= 1; },
    (t: ReturnType<typeof sample>) => { t.boards.frames[2] = t.boards.frames[3]; },
    (t: ReturnType<typeof sample>) => { t.boards.frames.pop(); },
    (t: ReturnType<typeof sample>) => { t.choice.facts.composition.target[0] = t.choice.facts.composition.target[1]; },
    (t: ReturnType<typeof sample>) => { t.choice.facts.composition.signatures = []; },
    (t: ReturnType<typeof sample>) => { t.choice.facts.direction.ref = 'uncited'; },
    (t: ReturnType<typeof sample>) => { t.choice.facts.index--; },
    (t: ReturnType<typeof sample>) => { t.receipt.nativeCheck.observationRef = t.choice.capturedAt.observationRef; },
    (t: ReturnType<typeof sample>) => { t.receipt.restart = {}; },
    (t: ReturnType<typeof sample>) => { t.receipt.nativeCheck.matched = false; },
  ]) {
    const t = sample();
    alter(t);
    assert.equal(t.read(), undefined);
  }
});

test('a local step reports the held mark only while every intermediate frame agrees', () => {
  const file = '../docs/diagnostics/sic-clarity-lot-3/series-16-SS05-3.json.gz';
  const p = JSON.parse(gunzipSync(readFileSync(new URL(file, import.meta.url))).toString()).find((v: any) => v.action === 31);
  const choice = p.summary.choice;
  const boards = { before: p.before.frame, after: p.after.frame, frames: p.after.frames };
  const read = () => observedCarryContact(choice, p.receipt, false, boards);
  choice.facts.remaining = 1;
  assert.match(renderSentence(read()!), /to row 8, column 13.*stayed on the mark at row 10, column 3/);
  choice.facts.remaining = 2;
  assert.equal(read(), undefined);
  choice.facts.remaining = 1;
  boards.frames[1][30][9] ^= 1;
  assert.equal(read(), undefined);
});
