import assert from 'node:assert/strict';
import test from 'node:test';
import fixture from './fixtures/sic-highlighted-transfer-cava-f.json' with { type: 'json' };
import { highlightedTransferChoiceRationale } from '../src/sic/choice-highlighted-transfer.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';

type Facts = Parameters<typeof highlightedTransferChoiceRationale>[0];
const facts = () => structuredClone(fixture.facts) as unknown as Facts;
const selected = { click: [7, 50] as NativePoint, arrival: [42, 57] as NativePoint };
const at = { observationRef: fixture.decisionRef, sequence: 73, level: 6, stepIndex: 0 };

test('the retained portal trial names the clicked entrance and remote landing without treating the opposite direction as verified', () => {
  const choice = highlightedTransferChoiceRationale(facts(), fixture.evidence, selected);
  assert.ok(choice?.expected);
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured);
  const why = renderSentence(captured.clause), check = renderSentence(choice.expected);
  assert.match(why, /highlighted portal at pixel \(8, 51\).*matching portal at pixel \(43, 58\)/);
  assert.match(why, /Click at pixel \(8, 51\) may transfer the piece at pixel \(22, 58\)/);
  assert.match(why, /10 modeled jumps.*exit at pixel \(29, 9\)/);
  assert.match(why, /2 unverified marks/);
  assert.match(why, /collection of the mark at pixel \(22, 58\) remains unconfirmed/);
  assert.doesNotMatch(why, /earlier return showed|verified landing/);
  assert.match(check, /piece at pixel \(22, 58\).*matching portal at pixel \(43, 58\)/);
  assert.match(check, /highlighted landings from pixel \(43, 58\)/);
  assert.match(check, /mark at pixel \(22, 58\) does not appear after the departure/);
});

test('an unhighlighted click, wrong paired endpoint, wrong route end or absent evidence cannot certify a portal trial', () => {
  const base = facts();
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence, { ...selected, click: [28, 43] }), undefined);
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence, { ...selected, arrival: [7, 50] }), undefined);
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence, { ...selected, arrival: [41, 57] }), undefined);
  assert.equal(highlightedTransferChoiceRationale(base, [], selected), undefined);
  assert.equal(highlightedTransferChoiceRationale(base, [''], selected), undefined);
  const missingHighlight = facts() as Facts & { scene: typeof fixture.facts.scene };
  missingHighlight.scene.scene.moves = missingHighlight.scene.scene.moves.filter(tile => tile.point.join(',') !== '7,50');
  assert.equal(highlightedTransferChoiceRationale(missingHighlight, fixture.evidence, selected), undefined);
  const wrongGoal = facts() as Facts & { scene: typeof fixture.facts.scene };
  wrongGoal.scene.scene.goal.point = [35, 8];
  assert.equal(highlightedTransferChoiceRationale(wrongGoal, fixture.evidence, selected), undefined);
  assert.equal(highlightedTransferChoiceRationale({ ...base, routeLength: 9 }, fixture.evidence, selected), undefined);
});

test('a geometrically valid route that misses a required mark does not justify the collection plan', () => {
  const base: Facts = { ...facts(), known: false, requiredMarks: 1, confirmedMarks: 0, provisional: false,
    possibleSupports: 0, consumedSupports: 0, routeLength: 3, offset: [1, 2],
    route: [{ point: [1, 2] }, { point: [11, 12] }, { point: [13, 13] }],
    scene: { scene: { actor: { point: [0, 0] }, goal: { point: [13, 13] }, moves: [{ point: [1, 2] }],
      portal: { ends: [{ point: [1, 2] }, { point: [10, 10] }], ink: 0, pattern: 'paired patterned tiles' } },
    collection: { goals: [[11, 12]], verified: [], provisional: null }, checkedTransfers: [] } };
  const command = { click: [1, 2] as NativePoint, arrival: [10, 10] as NativePoint };
  assert.ok(highlightedTransferChoiceRationale(base, fixture.evidence, command));
  const missed = structuredClone(base) as Facts & { scene: { collection: { goals: number[][] } } };
  missed.scene.collection.goals = [[12, 11]];
  assert.equal(highlightedTransferChoiceRationale(missed, fixture.evidence, command), undefined);
});

test('a retained transfer needs its own cited direction-specific witness', () => {
  const base = facts() as Facts & { scene: typeof fixture.facts.scene & { transferEvidence?: Record<string, string[]> } };
  base.known = true;
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence, selected), undefined);
  base.scene.checkedTransfers.push('7,50');
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence, selected), undefined);
  const witness = fixture.evidence.slice(-2);
  base.scene.transferEvidence = { '42,57': witness };
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence, selected), undefined);
  base.scene.transferEvidence['7,50'] = witness;
  const choice = highlightedTransferChoiceRationale(base, fixture.evidence, selected);
  assert.ok(choice);
  assert.match(renderSentence(choice.clause), /earlier return showed the piece at pixel \(43, 58\) after Click at pixel \(8, 51\)/);
  assert.equal(highlightedTransferChoiceRationale(base, fixture.evidence.slice(0, -1), selected), undefined);
});

test('translating the scene moves every bound landmark while preserving the same portal experiment', () => {
  const shift = ([x, y]: readonly number[]): [number, number] => [x! + 3, y! + 2];
  const shiftKey = (key: string) => shift(key.split(',').map(Number)).join(',');
  const moveTiles = (value: unknown): unknown => Array.isArray(value) ? value.map(moveTiles)
    : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value)
      .map(([key, child]) => [key, key === 'point' ? shift(child as number[]) : moveTiles(child)])) : value;
  const base = moveTiles(facts()) as Facts & { scene: typeof fixture.facts.scene };
  base.scene.collection.goals = base.scene.collection.goals.map(shift);
  base.scene.collection.verified = base.scene.collection.verified.map(shiftKey);
  base.scene.collection.provisional = shiftKey(base.scene.collection.provisional);
  base.scene.checkedTransfers = base.scene.checkedTransfers.map(shiftKey);
  base.scene.scene.supports.consumed = base.scene.scene.supports.consumed.map(shiftKey);
  assert.deepEqual(base.scene.scene.supports.persistent, []);
  const choice = highlightedTransferChoiceRationale(base, fixture.evidence,
    { click: shift(selected.click), arrival: shift(selected.arrival) });
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause), check = renderSentence(choice.expected);
  assert.match(why, /portal at pixel \(11, 53\).*portal at pixel \(46, 60\)/);
  assert.match(why, /piece at pixel \(25, 60\)/);
  assert.match(why, /exit at pixel \(32, 11\)/);
  assert.match(check, /mark at pixel \(25, 60\)/);
  assert.doesNotMatch(why, /pixel \(8, 51\)|pixel \(43, 58\)/);
});

test('the current return cannot rewrite the retained trial and a future or foreign proof fails capture', () => {
  const mutable = facts() as Facts & { route: { point: number[] }[] };
  const choice = highlightedTransferChoiceRationale(mutable, fixture.evidence, selected);
  assert.ok(choice?.expected);
  const before = renderSentence(choice.clause);
  mutable.route[0]!.point[0] = 55;
  assert.equal(renderSentence(choice.clause), before);
  for (const ref of [
    fixture.decisionRef.replace(':revision:74:', ':revision:75:'),
    fixture.decisionRef.replace('sra-v6-', 'foreign-sra-v6-'),
  ]) {
    const candidate = highlightedTransferChoiceRationale(facts(), [ref], selected);
    assert.ok(candidate);
    assert.equal(captureChoiceRationale(candidate, at), undefined);
  }
});
