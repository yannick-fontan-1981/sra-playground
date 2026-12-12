import assert from 'node:assert/strict';
import test from 'node:test';
import { deliveryWalkFinding } from '../src/sic/delivery-walk-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { controlFinding, openingSample } from '../src/sic/slide-control-return.ts';

function interception() {
  const family = 'sic_verify_oriented_delivery', pose = [2, 2], face = [1, 0];
  const old = {pose, face, boxes:{}, face_value:5};
  const previousRemoval = {ref:'one:epoch:2:revision:11:frame:aa', contactRef:'one:epoch:2:revision:14:frame:bb',
    level:2, targets:[[1,3],[1,4]], from:[1,3], to:[2,3]};
  const facts = {schema:'sic.carrier-contact.v1', family, beforeRef:'one:epoch:3:revision:32:frame:cd',
    afterRef:'one:epoch:3:revision:33:frame:ef', input:'ACTION5', old, actual:structuredClone(old),
    targets:[[2,3]], resting:7, initialPeers:[{point:[3,2],inset:true}], finalPeers:[], shifts:[], due:null, previousRemoval};
  const decision = {command:facts.input, index:0, pose, face, targets:facts.targets, goal:[3,2], intercept:true};
  const evidence = [facts.beforeRef, previousRemoval.ref, previousRemoval.contactRef];
  const choice = {criterion:'delivery.test_interfering_carrier', facts:decision, evidence,
    capturedAt:{observationRef:facts.beforeRef, stepIndex:0}};
  const nativeCheck = {family, observationFacts:facts, observationRef:facts.afterRef, matched:true,
    reason:'interfering_carrier_removed'};
  const read = () => deliveryWalkFinding({command:5, sessionId:'one', fromLevel:3, toLevel:3, nativeCheck} as never,
    choice as never);
  return {facts, previousRemoval, evidence, read};
}

test('an earlier removal belongs to its own receiver map and does not identify the current peer', () => {
  const {read,evidence,facts} = interception();
  const report = read()!;
  assert.ok(isReasoningClause(report,0,ref=>evidence.includes(ref)));
  assert.match(renderSentence(report),/disappeared from row 3, column 4 after the contact.*level 2 showed that a piece moved from the receiver at row 4, column 2 to row 4, column 3/);
  assert.doesNotMatch(renderSentence(report),/other carrier moved a piece/);
  assert.match(renderSentence(report), /This move preceded the contact at level 2\.$/);
  facts.initialPeers.push({point:[2,3],inset:true});
  assert.equal(read(),undefined);
});

test('foreign or reversed witnesses and an unchanged receiver suppress just the earlier observation', () => {
  for (const alter of [
    (t: ReturnType<typeof interception>) => t.evidence.pop(),
    (t: ReturnType<typeof interception>) => t.previousRemoval.targets.push(t.previousRemoval.to),
    (t: ReturnType<typeof interception>) => t.previousRemoval.targets.shift(),
    (t: ReturnType<typeof interception>) => t.previousRemoval.level++,
    (t: ReturnType<typeof interception>) => t.evidence.push(t.previousRemoval.ref='two:epoch:2:revision:11:frame:aa'),
    (t: ReturnType<typeof interception>) => t.evidence.push(t.previousRemoval.ref='one:epoch:2:revision:15:frame:aa'),
  ]) {
    const t = interception();
    alter(t);
    const report = renderSentence(t.read()!);
    assert.match(report,/disappeared/);
    assert.doesNotMatch(report,/receiver|level/);
  }
});

function opening(left: boolean, ambiguous = false) {
  const paint = (shift:number) => Array.from({length:24}, (_,y) => Array.from({length:20}, (_,x) => {
    if (ambiguous && x === 15 && y === 9) return 2;
    const row = Math.floor(y/5);
    const origin = 8 + (row < 2 || left ? -shift : shift);
    return row < 4 && y%5 < 2 && x >= origin && x < origin + 2 ? row + 1 : 0;
  }));
  const boards = {before:paint(0),after:paint(3)};
  const boxes = [[1,20,2,21],[1,22,2,23]] as const, command = 'ACTION3';
  const choice = {criterion:'cavity-access.measured-stop-or-contrasting-control.v1',evidence:['a'],
    capturedAt:{observationRef:'a'}, facts:{command,strategy:'compare_access_to_slot',openings:boxes,slots:boxes.length}};
  const observationFacts = openingSample(command,'a','b',boards,boxes);
  const receipt = {command:3, fromLevel:2, toLevel:2, nativeCheck:{family:'sic_cavity_access', observationRef:'b',
    matched:null, reason:'observe_slide_and_stop', observationFacts}};
  const read = () => controlFinding(receipt as never,choice as never,boards);
  return {boards,read};
}
test('grouped correspondences retain both signed shifts, observed openings and separate doubts', () => {
  const {boards,read} = opening(false);
  const finding = read()!;
  assert.ok(isReasoningClause(finding));
  const palette = ['#000000','#F93C31','#FF851B','#4FCC30','#FFFFFF'];
  const phrase = renderSentence(finding,palette);
  assert.match(phrase,/red shape at pixel \(9, 1\) and the orange shape have matches 3 pixels to the left/);
  assert.match(phrase,/green shape at pixel \(9, 11\) and the white shape have matches 3 pixels to the right/);
  assert.match(phrase,/direct effect of Left remains unconfirmed.*2 candidate openings remained unchanged.*entry of a piece remains unconfirmed/);
  assert.match(renderSentence(opening(true).read()!),/^4 shapes have matches 3 pixels to the left/);
  assert.match(renderSentence(opening(false,true).read()!),/have matches at pixel/);
  boards.after[20]![1] = 1;
  assert.equal(read(),undefined);
});
