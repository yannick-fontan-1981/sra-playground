import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { framedSearchExplanation } from '../src/sic/framed-search-explanation.ts';
import { explainWorkshopChoice, observedServiceOrView, workshopTimeline } from '../src/sic/observed-service-or-view.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = (n: number) => 'test:epoch:2:revision:' + n + ':frame:afa';
const at = { observationRef: ref(5), sequence: 5, level: 2, stepIndex: 0 };
const checked = [1,2,3,4,5].map(i => ({ ref: ref(i), key: 'v'+i, matches: Number(i === 5) }));
const view = { command: 'ACTION6', point: [11,9], width: 8, height: 8, examined: 1749,
  reference: [49,0,58,9], image: [0,0,41,61], checked, repeat: false, options: [], window: [7,5,14,12] } as const;

test('view choice needs a point inside the match and a citation per counted view', () => {
  const refs = checked.map(v => v.ref);
  const choice = captureChoiceRationale(framedSearchExplanation(view, refs), at)!;
  assert.deepEqual(choice.evidence, refs);
  assert.match(renderSentence(choice.clause), /upper left corner.*\(8, 6\).*click at pixel \(12, 10\).*4 searched views/i);
  assert.match(renderSentence(choice.expected!), /level counter.*\(12, 10\)/i);
  const missing = framedSearchExplanation(view, refs.slice(1))!;
  assert.doesNotMatch(renderSentence(missing.clause), /4 searched views/);
  assert.equal(framedSearchExplanation({ ...view, point: [15,9] }, refs), undefined);
  assert.equal(captureChoiceRationale(framedSearchExplanation(view, [...refs,ref(6)]), at), undefined);
});

const palette = ['#000000', '#ffffff', '#9e6bd9', '#ffa033', '#43d9eb', '#ffe14a', '#8b5a2b'];
const layout = { rooms: [4,5].map((marker, i) => ({ marker, furnace: [i,0], output: 1 })), materials: [2,3,6], unit: 1 };
const stock = { workers: [0,1], hot: [false,false], stock: [[1,0,0],[0,0,1]] };
const end = { workers: [0,1], hot: [false,true], stock: [[0,1,0],[0,0,0]] };
const turn = { jobs: [{ kind:'rewrite', input:0, target:0 },{ kind:'burn', input:2, target:1 }],
  search: { turns: 3, favoredRemainingWork: true }, expected: end };

test('a panel click reserves the input without advancing the turn', () => {
  const choice = captureChoiceRationale(explainWorkshopChoice(layout as any, stock, turn as any,
    { panel: 0, col: 0, point: [12,5], pause: false }, [ref(5)]), at)!;
  assert.match(renderSentence(choice.clause, palette), /panel 1.*would convert/i);
  assert.match(renderSentence(choice.expected!, palette), /stock remains unchanged/);
  const facts = { schema: 'sic.workshop-return.v1', beforeRef: ref(5), afterRef: ref(6), completed: null, measured: stock };
  const result = observedServiceOrView(choice, facts, ref(6), false, 6, [12,5])!;
  assert.match(renderSentence(result, palette), /selected the purple material.*stock remained unchanged/i);
  assert.equal(observedServiceOrView(choice, facts, ref(6), false, 5), undefined);
  assert.equal(observedServiceOrView(choice, { ...facts, measured: end }, ref(6), false, 6, [12,5]), undefined);
});

test('the turn describes individual jobs and the receiver appearances independently', () => {
  const choice = captureChoiceRationale(explainWorkshopChoice(layout as any, stock, turn as any, null, [ref(5)]), at)!;
  assert.match(renderSentence(choice.clause, palette), /3 turns.*remaining work.*Space.*Panel 1.*convert.*Panel 2.*receiver.*consume/i);
  assert.match(renderSentence(choice.expected!, palette), /should be ready.*should be cooling/i);
  const facts = { schema:'sic.workshop-return.v1', beforeRef:ref(5), afterRef:ref(6), completed:null, measured:end };
  const result = observedServiceOrView(choice, { ...facts,
    measured: { hot:end.hot, workers:end.workers, stock:end.stock } }, ref(6), false, 5)!;
  assert.match(renderSentence(result, palette), /1 orange piece.*initial pattern.*changed pattern/);
  assert.equal(observedServiceOrView(choice, facts, ref(7), false, 5), undefined);
  assert.equal(observedServiceOrView(choice, undefined, ref(6), false, 5), undefined);
});

test('stock, first joint proof, repeated flashes and persistence require separate observations', () => {
  const empty = { stock: [[0,0,0],[0,0,0]], workers: [1,0], hot: [true,true] };
  const frames = [[2,2],[2,2],[1,1],[0,0],[1,1],[0,0],[0,0]].map(row => [row]);
  const measure = (rows: readonly (readonly number[])[]) => rows === frames[0] ? stock : rows === frames[1]
    ? { ...empty, hot:[false,false] } : empty;
  const observe = (sequence: typeof frames) => workshopTimeline(layout as any, sequence, 2, palette, measure, empty);
  assert.deepEqual(observe(frames), { stockFrame:2, proofFrame:3, flashes:[3,5], steadyFrom:6, last:7 });
  assert.deepEqual(workshopTimeline(layout as any, frames, 2, palette, rows => rows === frames[3] ? null : measure(rows), empty),
    observe(frames), 'panel occlusion between pulses does not erase the receiver tiles');
  assert.deepEqual(observe(frames.slice(0,3)).flashes, []);
  assert.deepEqual(observe([...frames.slice(0,4),[[1,0]],...frames.slice(5)]).flashes, []);
  assert.deepEqual(observe([...frames,[[1,1]]]).flashes, []);
});

test('joint arrivals keep both panel numbers, the remaining stock and receiver states', () => {
  const together = { ...end, workers: [1, 1], stock: [[0,0,0],[1,0,0]] };
  const joint = { ...turn, jobs: [{ kind:'move', input:0, target:1 }, turn.jobs[1]], expected: together };
  const choice = captureChoiceRationale(explainWorkshopChoice(layout as any, stock, joint as any, null, [ref(5)]), at)!;
  assert.match(renderSentence(choice.expected!, palette), /Panel 1 and panel 2 should show the yellow room.*empty.*ready.*1 purple piece.*cooling/);
  const result = observedServiceOrView(choice, { schema:'sic.workshop-return.v1', beforeRef:ref(5), afterRef:ref(6),
    completed:null, measured:together }, ref(6), false, 5)!;
  assert.match(renderSentence(result, palette), /Panel 1 and panel 2 showed the yellow room.*initial pattern.*changed pattern/);
});
