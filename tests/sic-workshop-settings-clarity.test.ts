import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { explainWorkshopChoice, observedServiceOrView } from '../src/sic/observed-service-or-view.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { WorkshopLayout, WorkshopTurn } from '../src/sic/stocked-service-turn.ts';

const ref = (revision: number) => 'shop:epoch:2:revision:' + revision + ':frame:abc';
const at = { observationRef: ref(8), sequence: 8, level: 2, stepIndex: 0 };
const palette = ['#000000', '#ffffff', '#9e6bd9', '#ffa033', '#43d9eb', '#ffe14a', '#8b5a2b'];
const layout = { rooms: [4,5].map((marker, i) => ({ marker, furnace: [i,0], output: 1 })),
  materials: [2,3,6], unit: 1 } as WorkshopLayout;
const stock = { workers: [0,1], hot: [false,false], stock: [[2,1,0],[0,1,2]] };
const turn: WorkshopTurn = {
  jobs: [{ kind:'rewrite', input:0, target:0 }, { kind:'burn', input:2, target:1 }],
  expected: { workers: [0,1], hot: [false,true], stock: [[1,2,0],[0,1,1]] }
};
const point = [12,5] as const;
const ret = { schema: 'sic.workshop-return.v1', beforeRef: ref(8), afterRef: ref(9), completed: null, measured: stock };
const select = (panel: number, col: number, plan = turn) => captureChoiceRationale(explainWorkshopChoice(layout, stock, plan,
  { panel, col, pause:false, point }, [ref(8)]), at)!;

test('the confirmed control prepares a conversion or a ready receiver without spending stock', () => {
  const a = select(0, 1), b = select(1, 1);
  const result = observedServiceOrView(a, ret, ref(9), false, 6, point)!;
  assert.match(renderSentence(result, palette),
    /selected the operation at pixel \(13, 6\).*stock remained unchanged.*2 purple pieces.*can convert 1 purple piece into 1 orange piece.*when Space begins the planned turn/);
  assert.match(renderSentence(observedServiceOrView(b, ret, ref(9), false, 6, point)!, palette),
    /Panel 2 can use the ready receiver at pixel \(2, 1\).*consume 1 brown piece when Space begins/);
  assert.equal(observedServiceOrView({ ...a, clause:b.clause }, ret, ref(9), false, 6, point), undefined);
  assert.equal(observedServiceOrView({ ...a, clause:a.expected! }, ret, ref(9), false, 6, point), undefined);
  assert.equal(observedServiceOrView(a, ret, ref(9), false, 6, [13,5]), undefined);
  assert.equal(observedServiceOrView(a, { ...ret, measured:turn.expected }, ref(9), false, 6, point), undefined);
});

test('selecting the transfer symbol and selecting its destination have different checks', () => {
  const plan: WorkshopTurn = { jobs: [{ kind:'move', input:0, target:1 }, null],
    expected: { workers: [1,1], hot: [false,false], stock: [[1,1,0],[1,1,2]] } };
  const symbol = select(0,1,plan), room = select(0,3,plan);
  assert.match(renderSentence(symbol.expected!, palette), /selects the transfer at pixel/);
  assert.match(renderSentence(room.expected!, palette), /selects the yellow room at pixel/);
  assert.match(renderSentence(observedServiceOrView(room, ret, ref(9), false, 6, point)!, palette),
    /selected the yellow room.*unchanged.*can move 1 purple piece from the cyan room to the yellow room when Space begins/);
});

test('a composite inventory is distinct from its receiver, in both forecast and measurement', () => {
  const choice = captureChoiceRationale(explainWorkshopChoice(layout, stock, turn, null, [ref(8)]), at)!;
  assert.match(renderSentence(choice.expected!, palette),
    /2 orange pieces\. Its receiver should be ready with its initial pattern.*1 brown piece\. Its receiver should be cooling with a changed pattern/);
  const result = observedServiceOrView(choice, { ...ret, measured:turn.expected }, ref(9), false, 5)!;
  assert.match(renderSentence(result, palette), /2 orange pieces\. The initial pattern indicated a ready receiver.*1 brown piece\. A changed pattern indicated a cooling receiver/);
});

test('simultaneous transfers count destination slots once and only with visible capacity', () => {
  const rooms = layout.rooms.map(r=>({...r,places:[point,[2,2],[3,3],[4,4]]}));
  const plan={jobs:[{kind:'move',input:0,target:1},{kind:'move',input:1,target:1}],
    search:{turns:2,favoredRemainingWork:false},
    expected:{workers:[1,1],hot:[false,false],stock:[[0,0,0],[1,2,0]]}} as WorkshopTurn;
  const state={workers:[0,0],hot:[false,false],stock:[[1,1,0],[0,1,0]]};
  const reason=(l:WorkshopLayout) => renderSentence(explainWorkshopChoice(l,state,plan,null,[ref(8)]).clause,palette);
  assert.equal(reason({...layout,rooms} as WorkshopLayout).match(/would use 3 of 4 slots after the turn/g)?.length,1);
  assert.doesNotMatch(reason(layout),/slots/);
});

test('a pause preserves worker locations, stock and receiver states without starting a turn', () => {
  const paused: WorkshopTurn = { ...turn, jobs: [turn.jobs[0]!, null] };
  const edit = { panel: 1, col: 1, pause: true, point };
  const choose = (plan: WorkshopTurn) => captureChoiceRationale(explainWorkshopChoice(layout, stock, plan, edit, [ref(8)]), at)!;
  const choice = choose(paused);
  const result = observedServiceOrView(choice, ret, ref(9), false, 6, point)!;
  assert.match(renderSentence(result, palette), /Panel 2 selected pause at pixel \(13, 6\).*worker locations.*receiver states remained unchanged/);
  assert.equal(observedServiceOrView(choose(turn), ret, ref(9), false, 6, point), undefined);
  assert.equal(observedServiceOrView(choice, { ...ret, measured: { ...stock, hot: [true, false] } }, ref(9), false, 6, point), undefined);
});

test('a receiver can be cooling in an empty room after a simultaneous turn', () => {
  const state = { ...stock, stock: [[1,0,0],[0,0,1]] };
  const plan = { ...turn, expected: { ...turn.expected, stock: [[0,1,0],[0,0,0]] } };
  const choice = captureChoiceRationale(explainWorkshopChoice(layout, state, plan, null, [ref(8)]), at)!;
  assert.match(renderSentence(choice.expected!, palette), /empty and its receiver should be cooling with a changed pattern/);
  const result = observedServiceOrView(choice, { ...ret, measured: plan.expected }, ref(9), false, 5)!;
  assert.match(renderSentence(result, palette), /yellow room was empty\. A changed pattern indicated a cooling receiver/);
  assert.equal(observedServiceOrView(choice, { ...ret, measured: { ...plan.expected, hot: [false, false] } }, ref(9), false, 5), undefined);
});

test('only identical room stocks and independently matched patterns allow a shared reading', () => {
  const forecast = (expected: WorkshopTurn['expected']) =>
    captureChoiceRationale(explainWorkshopChoice(layout, stock, { ...turn, expected }, null, [ref(8)]), at)!;
  const common = { workers:[1,0], stock:[[0,1,0],[0,1,0]], hot:[false,false] };
  const choice = forecast(common);
  assert.equal(renderSentence(choice.expected!, palette),
    'Panel 1 should show the yellow room. Panel 2 should show the cyan room. Each room should contain 1 orange piece. Each receiver should be ready with its initial pattern.');
  assert.match(renderSentence(observedServiceOrView(choice, { ...ret, measured:common }, ref(9), false, 5)!, palette),
    /Each room contained 1 orange piece\. Each receiver was ready with its initial pattern\./);
  assert.equal(observedServiceOrView(choice, { ...ret, measured:{ ...common, hot:[false,true] } }, ref(9), false, 5), undefined);
  for (const changed of [{ ...common, workers:[0,0] }, { ...common, stock:[[0,1,0],[1,0,0]] }]) {
    const text = renderSentence(forecast(changed).expected!, palette);
    assert.match(text, /cyan room should contain.*yellow room should contain.*Each receiver should be ready/);
    assert.doesNotMatch(text, /Each room/);
  }
  const mixed = renderSentence(forecast({ ...common, hot:[true,false] }).expected!, palette);
  assert.match(mixed, /cyan room should contain.*cooling with a changed pattern.*yellow room should contain.*ready with its initial pattern/);
  assert.doesNotMatch(mixed, /Each room|Each receiver/);
  const hot = { ...common, hot:[true,true], stock:[[0,0,0],[0,0,0]] };
  assert.match(renderSentence(forecast(hot).expected!, palette), /Each room should be empty\. Each receiver should be cooling with a changed pattern/);
});
