import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { seatedAccessChoice, bandTransferChoice, inventoryAccessChoice, glyphEditingChoice,
  materialAssemblyChoice, transportContactChoice } from '../src/sic/choice-access-rationales.ts';
import { exactJointPath, type JointScene } from '../src/logos-engine/v6-joint-transport.ts';

const current = 'access-choice:epoch:1:revision:4:frame:abcdef01';
const prior = 'access-choice:epoch:1:revision:2:frame:abcdef02';
const refs = [current, prior];
const text = (choice: ChoiceRationale) => {
  const captured = captureChoiceRationale(choice, { observationRef: current, sequence: 3, level: 1, stepIndex: 0 });
  assert.ok(captured);
  assert.deepEqual(captured.facts, choice.facts);
  const result = resolutionSentence(captured.clause, [], captured);
  assert.ok(result, 'The actual Resolution Summary renderer must retain this source clause');
  return result;
};

test('seated access: a failed contact changes a shortest approach into an explicit entry test', () => {
  const facts = { seated: false, entersFrame: false, probe: false, roomIntent: null, knownRooms: 0, reserve: null,
    routeLength: 4, refusals: [], contactEvidence: null, darkProbe: false, target: [6, 4] };
  const approach = text(seatedAccessChoice(facts, refs));
  const entry = text(seatedAccessChoice({ ...facts, seated: true, entersFrame: true, contactEvidence: prior }, refs));
  const detour = text(seatedAccessChoice({ ...facts, refusals: ['ACTION3'] }, refs));
  assert.match(approach, /shortest route reaches the planned contact.*4 commands/);
  assert.match(entry, /earlier contact did not advance the level.*check whether.*enters.*frame/);
  assert.match(detour, /excludes 1 connection.*earlier return/);
});

test('seated access: a surveyed room permits capacity release while an unknown room needs a survey', () => {
  const facts = { seated: false, entersFrame: false, probe: false, roomIntent: 'release', knownRooms: 2, reserve: 6,
    routeLength: 3, refusals: [], contactEvidence: null, darkProbe: false, target: [6, 4] };
  assert.match(text(seatedAccessChoice(facts, refs)), /earlier observation recorded 2 regions.*release may free.*capacity/);
  assert.match(text(seatedAccessChoice({ ...facts, roomIntent: 'survey', knownRooms: 1 }, refs)), /layout of the unmeasured region.*control may reveal/);
  assert.match(text(seatedAccessChoice({ ...facts, roomIntent: 'refill', reserve: 2 }, refs)), /restore the budget.*route requires the budget/);
});

test('band alignment: a measured passage threshold differs from a still-unverified door effect', () => {
  const facts = { kind: 'door' as const, known: true, before: [2, 2], projected: [2, 2],
    targets: [{ band: 0, amount: 2 }, { band: 1, amount: 2 }], routeLength: 1, measuredLimits: [], markerCount: 2 };
  const known = text(bandTransferChoice(facts, refs));
  const probe = text(bandTransferChoice({ ...facts, known: false }, refs));
  assert.match(known, /observed fill matches the required threshold.*measured passage can move 2 marks/);
  assert.match(probe, /check whether the passage moves 2 marks/);
  assert.doesNotMatch(probe, /measured passage can move/);
});

test('band alignment: a temporary transfer away from the target is not described as improvement', () => {
  const facts = { kind: 'transfer' as const, known: true, before: [2, 2], projected: [1, 3],
    targets: [{ band: 0, amount: 1 }], routeLength: 3, measuredLimits: [], markerCount: 1 };
  assert.match(text(bandTransferChoice(facts, refs)), /0 projected mismatches are less than 1 observed mismatch/);
  assert.match(text(bandTransferChoice({ ...facts, targets: [{ band: 0, amount: 2 }] }, refs)), /1 projected mismatch exceeds 0 observed mismatches/);
});

test('inventory: a matching shape enables collection; a different next object requires freeing a slot', () => {
  const facts = { kind: 'pick', milestone: 'unlock', known: true, recalled: false, reusable: false, retentionProven: false,
    beforeEnergy: 6, afterEnergy: 5, remaining: 4, freeSlots: 1, crossing: [3, 4], sourceState: {} };
  assert.match(text(inventoryAccessChoice(facts, refs)), /shape.*matches.*mark.*inventory has 1 free slot.*transfer can prepare/);
  assert.match(text(inventoryAccessChoice({ ...facts, kind: 'deposit', freeSlots: 0 }, refs)), /next passage needs the different object.*release frees the slot/);
  assert.match(text(inventoryAccessChoice({ ...facts, kind: 'pick', known: false }, refs)), /check whether the empty slot holds/);
});

test('inventory: reusable-key retention remains a test until a prior return supplies proof', () => {
  const facts = { kind: 'unlock', milestone: 'finish', known: true, recalled: false, reusable: true, retentionProven: false,
    beforeEnergy: 6, afterEnergy: 5, remaining: 4, freeSlots: 0, crossing: [3, 4], sourceState: {} };
  assert.match(text(inventoryAccessChoice(facts, refs)), /check whether the object stays at the slot/);
  assert.match(text(inventoryAccessChoice({ ...facts, retentionProven: true }, refs)), /earlier return supported the retained object/);
  assert.match(text(inventoryAccessChoice({ ...facts, kind: 'charge', afterEnergy: 8 }, refs)), /remaining route needs the budget.*model predicts 8 commands after the refill/);
});

test('inventory: a measured approach does not establish a transfer that has not been tried', () => {
  const facts = { kind: 'source', milestone: null, known: true, recalled: false, reusable: false, retentionProven: false,
    beforeEnergy: 20, afterEnergy: null, remaining: 3, freeSlots: null, crossing: [1, 4], sourceState: { transfer: null },
    interaction: false, knownDisplacement: true };
  const approach = text(inventoryAccessChoice(facts, refs));
  const unknownDirection = text(inventoryAccessChoice({ ...facts, known: false, knownDisplacement: false }, refs));
  const contact = text(inventoryAccessChoice({ ...facts, interaction: true, known: false }, refs));
  assert.match(approach, /test of the transfer needs the contact.*measured control can approach.*3 commands/);
  assert.doesNotMatch(approach, /measured transfer|slot holds/);
  assert.match(unknownDirection, /check whether the unmeasured control moves.*toward the selected object/);
  assert.match(contact, /check whether the empty slot holds/);
  assert.notEqual(approach, unknownDirection);
});

test('glyph editing: an open edit cycle takes priority over an entirely unmeasured control', () => {
  const facts = { mode: 'word' as const, before: ['a', 'b'], focus: 0, expected: null, nextFocus: null, goal: ['b', 'b'],
    nextEdit: null, routeLength: null, comparedRoutes: [], openCycle: true, observedEdit: true, unmeasured: 2,
    probeSide: null, shortestProbe: false, rules: 2, stages: 1, derivation: [] };
  assert.match(text(glyphEditingChoice(facts, refs)), /selected control changed the symbol.*missing step.*measured cycle/);
  assert.match(text(glyphEditingChoice({ ...facts, openCycle: false, observedEdit: false }, refs)), /observed order ranks the unmeasured control first among 2 eligible controls/);
});

test('glyph editing: derived words, synthesized rule tables and cursor preparation keep separate causes', () => {
  const facts = { mode: 'word' as const, before: ['a', 'b'], focus: 0, expected: ['b', 'b'], nextFocus: 0, goal: ['b', 'b'],
    nextEdit: null, routeLength: 1, comparedRoutes: [2, 3], openCycle: false, observedEdit: true, unmeasured: 0,
    probeSide: null, shortestProbe: false, rules: 2, stages: 1, derivation: [] };
  assert.match(text(glyphEditingChoice(facts, refs)), /visible rules supply the required sequence.*0 projected mismatches are less than 1 observed mismatch/);
  assert.match(text(glyphEditingChoice({ ...facts, mode: 'rule' }, refs)), /projected rule fits both observed examples/);
  assert.match(text(glyphEditingChoice({ ...facts, expected: ['a', 'b'], nextFocus: 1, nextEdit: 1 }, refs)), /next edit needs the selection at the unmatched slot/);
});

test('assembly: observed turning differs from a speculative turning control, and global turn cost survives selection', () => {
  const facts = { strategy: 'orient_produced_core', marked: true, replacement: false, fringe: { 2: 4 }, carriers: 2,
    recalled: true, reorient: true, measuredTurn: 1, totalTurns: 3, pieceTurns: 1, source: false, targetColor: 2,
    openRequests: 2, marks: [[0, 0, 2]] };
  assert.match(text(materialAssemblyChoice(facts, refs)), /observed orientation differs.*measured control can rotate/);
  assert.match(text(materialAssemblyChoice({ ...facts, measuredTurn: null }, refs)), /check whether the untested control rotates/);
  assert.match(text(materialAssemblyChoice({ ...facts, strategy: 'select_produced_piece' }, refs)), /earlier delivery connected.*selected assignment minimizes.*3 turns/);
});

test('assembly: matching fringes and a replacement retaining their marks enable different experiments', () => {
  const facts = { strategy: 'combine_compatible_material', marked: true, replacement: false, fringe: { 2: 4 }, carriers: 2,
    recalled: false, reorient: false, measuredTurn: null, totalTurns: null, pieceTurns: null, source: false,
    targetColor: null, openRequests: 2, marks: null };
  assert.match(text(materialAssemblyChoice(facts, refs)), /earlier click marked.*count.*selected piece.*matches.*other piece.*check whether 2 pieces combine/);
  assert.match(text(materialAssemblyChoice({ ...facts, strategy: 'open_replacement_material', replacement: true }, refs)), /new piece contains.*earlier piece.*check whether.*releases the smaller piece/);
});

test('transport: model-derived stance prepares a push; occupying and temporarily vacating a target are distinct', () => {
  const facts = { push: false, occupied: 0, projected: 0, targets: 2, nextPush: true, movesToPush: 3,
    shortest: 6, onlyStart: false, learned: true, vacates: false, stance: [2, 0], from: [2, 1], to: [2, 2], futureSite: [3, 2] };
  assert.match(text(transportContactChoice(facts, refs)), /next push requires the controlled piece behind the movable piece/);
  assert.match(text(transportContactChoice({ ...facts, push: true, projected: 1 }, refs)), /model predicts 1 of 2 occupied slots/);
  assert.match(text(transportContactChoice({ ...facts, push: true, occupied: 1, projected: 0, vacates: true }, refs)), /modeled route requires the free slot.*may leave the occupied slot/);
});

test('transport source search preserves blocked-versus-irreversible starts before producing a preparation reason', () => {
  const scene: JointScene = { scale: 2, offset: [0, 0], player: [2, 1], wall_count: 0, sprite_count: 3,
    floor: new Set(['0,1', '1,1', '2,1', '3,1', '0,2', '1,2', '2,2']), boxes: new Set(['1,1']), targets: new Set(['3,1']) };
  const planned = exactJointPath(scene, { Up: [0, -1], Down: [0, 1], Left: [-1, 0], Right: [1, 0] }, 1, () => 0);
  assert.equal(planned.path[0]![0], 'Down');
  assert.equal(planned.consideredStarts.find(item => item.action === 'Left')!.kind, 'cannot_reach_target');
  assert.equal(planned.consideredStarts.find(item => item.action === 'Up')!.kind, 'blocked');
  const reason = transportContactChoice({ push: planned.path[0]![1], occupied: 0, projected: 0, targets: 1,
    nextPush: true, movesToPush: planned.path.findIndex(step => step[1]), shortest: planned.path.length,
    onlyStart: false, learned: false, vacates: false, stance: [0, 1], from: [1, 1], to: [2, 1], futureSite: [3, 1] }, refs);
  assert.equal(reason.facts.shortest, planned.path.length);
  assert.match(text(reason), /next push requires.*shortest route may reach/);
});
