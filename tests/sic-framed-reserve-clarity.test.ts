import test from 'node:test';
import assert from 'node:assert/strict';
import { framedChoiceRationale, type FramedChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'test:epoch:1:revision:5:frame:abc';
const known = { shape: true, rotation: true, color: true };
const read = (f: FramedChoiceFacts, refs = [ref]) => renderSentence(framedChoiceRationale(f, refs).clause);
const refills = [{ at: [3, 5], steps: 3, before: 2, after: 7 }];
const route = { obligation: 'recharge', target: [3, 5], effect: null, steps: 8, reserve: 4, recharges: 1,
  meter: { observation_ref: ref, steps_before_empty: 4 }, budget: { end: 'exit', endAt: [7, 7], nextSteps: 3, refills },
  walk: [{ command: 'ACTION4', from: [1, 1], to: [3, 1], remaining_after: 3 },
    { command: 'ACTION2', from: [3, 1], to: [3, 3], remaining_after: 2 }] };
const refill: FramedChoiceFacts = { kind: 'managed', purpose: 'recharge', contact: false, known, input: 'ACTION2',
  current: { at: [1, 1], pitch: 2, evidence: ref }, target: [6, 6, 9, 9], step: { command: 'ACTION2',
    from: [3, 1], landing: [3, 3], remainingReserve: 2 }, model: {}, route, distance: 8, reserve: 4, index: 1 };
test('the route to a refill keeps the live gauge separate from the contact forecast', () => {
  assert.equal(read(refill), 'The route requires 7 moves to reach the exit at pixel (8, 8), but the reserve covers 3 moves. The piece should reach the refill at pixel (4, 6) in 2 moves. Down should move the piece to pixel (4, 4). The contact should increase the reserve from 2 moves to 7 moves.');
  assert.doesNotMatch(read(refill, []), /Down should/);
  assert.doesNotMatch(read({ ...refill, input: 'ACTION4' }), /should move/);
  assert.doesNotMatch(read({ ...refill, route: { ...route, target: [1, 0] } }), /Down should/);
  assert.doesNotMatch(read({ ...refill, route: { ...route, walk: route.walk.slice(1) } }), /Down should/);
});
test('a second projected refill must be reachable from the first, with a consistent balance', () => {
  const text = (before: number) => read({ ...refill, route: { ...route, recharges: 2, budget: { ...route.budget,
    refills: [...refills, { at: [7, 5], steps: 5, before, after: 7 }] } } });
  assert.match(text(6), /includes a second refill at pixel \(8, 6\)/);
  assert.doesNotMatch(text(5), /Down should/);
});

const glyph = { ink: 5, mask: '0,0;0,1' };
const model = { at: [6, 9], acquired: 2, layout: { pitch: 3, goals: [{ at: [3, 3], glyph }, { at: [6, 6], glyph }] } };
const leg = { action: 'ACTION3', entry: [3, 9], step: [3, 9], expected: { ink: 2, mask: '0,0;1,0' } };
const step = { ...leg, effect: null, units: 3, goal: 0, purpose: 'exit', target: [3, 3], distance: 7 };
const exit: FramedChoiceFacts = { kind: 'cycle', purpose: 'exit', input: 'ACTION3', contact: false, known,
  current: [6, 9], target: [3, 3], step, model, distance: 7, reserve: 3, index: 0 };
test('exit is a plan label, not a match. Compare the predicted color and arrangement independently', () => {
  assert.match(read(exit), /Left should move the piece to pixel \(4, 10\).*needs a change of color and arrangement.*7 moves, but the reserve covers 3 moves/);
  assert.match(read({ ...exit, step: { ...step, expected: { ...glyph, ink: 2 } } }), /change of color to match/);
  assert.match(read({ ...exit, step: { ...step, expected: glyph } }), /predicted motif matches/);
  assert.doesNotMatch(read(exit), /remaining moves at the exit/);
});
test('a conflicting goal, an unexpected transfer or a missing prefix leg precludes the forecast', () => {
  assert.doesNotMatch(read({ ...exit, model: { ...model, acquired: 0 } }), /Left should/);
  assert.doesNotMatch(read({ ...exit, step: { ...step, entry: [0, 9] } }), /Left should/);
  assert.doesNotMatch(read({ ...exit, step: { ...step, walk: [leg] }, index: 1 }), /Left should/);
  assert.doesNotMatch(read({ ...exit, target: [6, 6] }), /Left should/);
});

const stationBudget = { nextSteps: 2, end: 'exit', endAt: [8, 4], refills: [{ at: [4, 4], before: 2, after: 7, steps: 2 }] };
const stationStep = { purpose: 'recharge', action: 'ACTION4', step: [4, 2], entry: [4, 2], target: [4, 4], effect: null,
  budget: stationBudget, units: 3, distance: 6 };
const stationModel = { at: [2, 2], layout: { pitch: 2, reserve: { cost: 3 }, charges: [[4, 4]], exit: [8, 4], color: [6, 2], shape: [2, 4] } };
const station: FramedChoiceFacts = { kind: 'cycle', purpose: 'recharge', input: 'ACTION4', contact: false, known,
  current: [2, 2], target: [4, 4], step: stationStep, model: stationModel, distance: 6, reserve: 3, budget: stationBudget, index: 0 };
const expected = (facts: FramedChoiceFacts) => {
  const clause = framedChoiceRationale(facts, [ref]).expected;
  return clause && renderSentence(clause);
};
test('station approach separates current stock, next reading, projected contact and route cost', () => {
  assert.match(read(station), /6 moves to reach the exit at pixel \(9, 5\), but the reserve covers 3 moves.*Right.*from 2 moves to 7 moves/);
  assert.equal(expected(station), 'Verify the position of the piece at pixel (5, 3). Check whether the displayed motif remains unchanged. Compare the gauge with the forecast of 2 remaining moves.');
  assert.equal(expected({ ...station, step: { ...stationStep, entry: [6, 2] } }), undefined);
  assert.equal(expected({ ...station, step: { ...stationStep, effect: 'transport' } }), undefined);
  assert.equal(expected({ ...station, input: 'ACTION3' }), undefined);
  assert.equal(expected({ ...station, index: 1 }), undefined);
  assert.equal(expected({ ...station, step: { ...stationStep, budget: { ...stationBudget, refills: [] } } }), undefined);
  assert.equal(framedChoiceRationale(station, []).expected, undefined);
});
test('station contact uses the projected refill value and never calls a test an exit', () => {
  const budget = { nextSteps: 1, end: 'station_test', refills: [{ at: [4, 4], before: 2, after: 7, steps: 1 }] };
  const step = { ...stationStep, step: [4, 4], entry: [4, 4], effect: 'charge', action: 'ACTION2', units: 2, budget };
  const touch = { ...station, model: { ...stationModel, at: [4, 2] }, current: [4, 2], contact: true, input: 'ACTION2', reserve: 2, step, budget };
  assert.match(expected(touch)!, /forecast of 7 remaining moves/);
  assert.match(read(touch), /unverified effect.*Down should reach the refill/);
  assert.doesNotMatch(read(touch), /exit/);
  assert.equal(expected({ ...touch, contact: false }), undefined);
  const short = { ...touch, distance: 2, step: { ...step, distance: 2 } };
  assert.doesNotMatch(read(short), /Down should reach/);
});
test('a change of shape and a change of color require separate checks on contact', () => {
  const budget = { ...stationBudget, nextSteps: 1, refills: [] };
  for (const [role, target, input, preserve] of [['color', [6, 2], 'ACTION4', 'shape'], ['shape', [2, 4], 'ACTION2', 'color']] as const) {
    const purpose = 'test_' + role, at = role === 'color' ? [4, 2] : [2, 2];
    const step = { ...stationStep, step: target, entry: target, target, action: input, purpose, effect: role, budget };
    const touch = { ...station, current: at, model: { ...stationModel, at }, contact: true, input, target, purpose, budget, step };
    assert.match(expected(touch)!, new RegExp('the ' + role + ' changes while the ' + preserve + ' remains unchanged'));
    assert.equal(expected({ ...touch, step: { ...step, effect: preserve } }), undefined);
  }
});

const earlier = 'test:epoch:1:revision:1:frame:dec';
const mappedBudget = { nextSteps: 1, end: 'exit', endAt: [8, 4], refills: [] };
const edge = { entry: [4, 2], to: [8, 2], evidence: [earlier] };
const mappedModel = { ...stationModel, layout: { ...stationModel.layout, evidence: earlier, cells: [edge.entry, edge.to] },
  landings: [edge], blocked: [] };
const mappedStep = { ...stationStep, step: edge.to, target: edge.to, effect: 'transport', purpose: 'transport',
  distance: 2, budget: mappedBudget };
const transfer: FramedChoiceFacts = { ...station, purpose: 'transport', model: mappedModel, step: mappedStep,
  contact: true, distance: 2, budget: mappedBudget, target: edge.to };
test('a mapped entry is distinct from the projected landing, a witnessed edge has its own premise', () => {
  assert.match(read(transfer), /Right.*entry at pixel \(5, 3\).*landing should be at pixel \(9, 3\) if the transfer follows the earlier map.*reserve covers 3 moves/);
  assert.match(expected(transfer)!, /landing at pixel \(9, 3\) after the entry at pixel \(5, 3\).*2 remaining moves/);
  assert.deepEqual(framedChoiceRationale(transfer, [ref]).evidence, [ref, earlier]);
  assert.match(read({ ...transfer, model: { ...mappedModel, landings: [{ ...edge, evidence: [ref] }] } }), /if the earlier transfer repeats/);
  for (const landings of [[], [edge, edge], [{ ...edge, to: [6, 2] }], [{ ...edge, evidence: [] }]]) {
    assert.equal(expected({ ...transfer, model: { ...mappedModel, landings } }), undefined);
  }
  assert.equal(expected({ ...transfer, input: 'ACTION2' }), undefined);
  assert.equal(expected({ ...transfer, model: { ...mappedModel, blocked: [{ from: [2, 2], to: edge.entry }] } }), undefined);
});

test('repeat a contact only after comparing the displayed property with the earlier return and the goal', () => {
  const shown = { ink: 2, mask: 'a' }, wanted = { ink: 4, mask: 'b' };
  const previous = { from: { ink: 3, mask: 'a' }, to: shown, evidence: ref };
  const layout = { ...stationModel.layout, wanted };
  const state = { ...stationModel, layout, at: [4, 2], colorEffects: [previous] };
  const leg = { ...mappedStep, entry: [6, 2], step: [6, 2], target: [6, 2], purpose: 'test_color', effect: 'color' };
  const touch = { ...transfer, purpose: leg.purpose, step: leg, model: state, current: state.at, shown, target: leg.target };
  assert.match(read(touch), /from color 3 to color 2 while the shape stayed unchanged.*exit requires color 4.*Right repeats/);
  assert.doesNotMatch(read(touch, [earlier]), /repeats/);
  assert.doesNotMatch(read({ ...touch, shown: wanted }), /repeats/);
  assert.doesNotMatch(read({ ...touch, shown: { ...shown, mask: 'b' } }), /repeats/);
  const effect = { from: shown, to: { ...shown, ink: 4 }, evidence: earlier };
  const retained = { ...state, rotation: { period: 2 }, retainedColors: [effect] };
  assert.match(read({ ...touch, model: retained }), /Right should change color 2 to color 4.*if the earlier effect repeats/);
  assert.doesNotMatch(read({ ...touch, model: { ...retained, retainedColors: [effect, effect] } }), /if the earlier effect repeats/);
});
