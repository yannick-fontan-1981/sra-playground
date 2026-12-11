import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import { observeFieldCarry, type FieldCarryPlan, type FieldCarryMemory } from '../src/sic/observed-field-carry.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { observedCarryContact } from '../src/sic/carry-contact-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'test:epoch:1:revision:7:frame:abcd';
const earlier = 'test:epoch:1:revision:1:frame:beef';
const details = { placed: [], addedSupport: false, movedSupport: false, onSupport: false };
function example(): FieldCarryPlan {
  return { observe: false, label: '', evidence: [ref, earlier], target: '7,7', marks: { '10,10': [1] },
    memory: { profile: { phase: [1,1], radius: 2, floor: 3, ink: 8, wall: 1 }, tried: [],
      controls: { ACTION1: { delta: [0,-1], ref } }, witness: earlier, body: '2,5,2' },
    composition: { key: 'fixture', signatures: ['shape'], target: ['10,7', '10,10'],
      searches: [{ kind: 'exit', found: true, commands: 1 }] },
    start: { actor: '7,10', bodies: ['10,10'] },
    steps: [{ action: { action_ref: 'ACTION1', data: {} }, after: { actor: '7,7', bodies: ['10,7'] } }] };
}

test('An incidental pair does not turn an exit route into a contact experiment', () => {
  const p = example();
  const read = () => fieldCarryStepChoice(p, 0, { ...details, placed: ['10,7'] }, '7,7', 3);
  assert.match(renderSentence(read().clause), /exit at row 3, column 3.*may leave the mark/);
  assert.doesNotMatch(renderSentence(read().clause), /contact/);
  assert.match(renderSentence(read().expected!), /row 3, column 4.*completion/);
  p.memory.witness = 'absent';
  assert.equal(read().expected, undefined);
  p.memory.witness = earlier;
  p.steps[0]!.after.actor = '4,10';
  assert.equal(read().expected, undefined);
});

test('A measured reflection can move both pieces, but needs its own witness', () => {
  const p = example();
  delete p.composition;
  p.reflectiveRoute = true;
  p.memory.mirror = { action: 'ACTION5', ref: earlier, previewInk: 3 };
  p.steps = [{ action: { action_ref: 'ACTION5', data: {} }, after: { actor: '1,4', bodies: ['1,7'] } }];
  const read = () => fieldCarryStepChoice(p, 0, { ...details, placed: ['1,7'] }, '7,7', 3);
  assert.match(renderSentence(read().expected!), /row 2, column 1.*row 4, column 4.*row 3, column 1/);
  p.memory.mirror.ref = 'absent';
  assert.equal(read().expected, undefined);
});

test('Re-read the support test and reject a stale board, missing witness or inconsistent return', () => {
  const events = [1,2].flatMap(i => JSON.parse(gunzipSync(readFileSync(new URL(
    '../docs/diagnostics/sic-clarity-lot-3/series-16-SS05-'+i+'.json.gz',import.meta.url))).toString()));
  let memory: FieldCarryMemory | undefined;
  for (const e of events.slice(0,10)) {
    const f = e.summary.choice.facts;
    memory = observeFieldCarry(memory, e.before.frame, e.after.frame, f.step.action, e.receipt.nativeCheck.observationRef,
      e.before.availableActionIds.map((n: number) => 'ACTION'+n), f.marks);
  }
  const e = events[17], c = e.summary.choice, f = c.facts;
  const plan = { ...f, evidence: c.evidence, memory, start: events[10].summary.choice.facts.before,
    steps: events.slice(10,18).map(x => x.summary.choice.facts.step) };
  const raw = fieldCarryStepChoice(plan, f.index, f.details, f.exit, 3);
  const choice = captureChoiceRationale(raw, c.capturedAt, c.continuation)!;
  const boards = { before: e.before.frame, after: e.after.frame, frames: e.after.frames };
  const observed = () => observedCarryContact(choice, e.receipt, false, boards);
  assert.match(renderSentence(observed()!), /new support appeared.*row 10, column 10.*not visible.*row 10, column 9/);
  boards.before = boards.after;
  assert.equal(observed(), undefined);
  boards.before = e.before.frame;
  assert.equal(observedCarryContact({ ...choice, evidence: [] }, e.receipt, false, boards), undefined);
  e.receipt.nativeCheck.matched = false;
  assert.equal(observed(), undefined);
});
