import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { loadLinkChoiceRationale, type LoadLinkFacts } from '../src/sic/choice-load-link-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const refs = ['test:epoch:2:revision:8:frame:cc', 'test:epoch:1:revision:6:frame:aa'];
const read = (facts: LoadLinkFacts) => {
  const raw = loadLinkChoiceRationale(facts, refs);
  const c = captureChoiceRationale(raw, { observationRef: refs[0]!, sequence: 7, stepIndex: 0, level: 2 });
  assert.ok(c?.expected);
  splitNativeState(raw, 'choice');
  const palette = ['#FFFFFF', '#1E93FF', '#F93C31'];
  return { why: renderSentence(c.clause, palette), check: renderSentence(c.expected, palette) };
};
const selection: LoadLinkFacts = {
  kind: 'select', command: 6, point: [5, 3], actor: [6, 12, 9, 14], target: [3, 2, 7, 4], goal: [31, 8, 33, 11],
  held: false, crossed: false, footGap: 1, loads: [], needsLoad: [], occupied: [], landing: [26, 12, 37, 12],
  selectedIndex: 1, chosenIndex: 0, openings: [
    { box: [13, 23, 16, 23], point: [15, 23], button: [3, 2, 7, 4], ink: 2, active: false, present: false, symbolPixels: 0 },
    { box: [35, 6, 35, 9], point: [35, 7], button: [10, 2, 14, 4], ink: 1, active: true, present: false, symbolPixels: 0 },
  ],
};

test('a link distinguishes activating a control, placing the symbol and checking the fall', () => {
  const select = read(selection);
  assert.match(select.why, /lacks the red symbol.*red control at pixel \(6, 4\).*redirect the fall/);
  assert.match(select.check, /is active/);
  const placement: LoadLinkFacts = { ...selection, kind: 'place', target: selection.openings[0]!.box, point: [15, 23],
    selectedIndex: 0, openings: selection.openings.map(o => ({ ...o, active: !o.active })) };
  assert.match(read(placement).check, /red symbol appears.*moving piece stays/);
  assert.equal(loadLinkChoiceRationale({ ...placement, point: [14, 23] }, refs), undefined);
  assert.equal(loadLinkChoiceRationale({ ...placement, selectedIndex: 1 }, refs), undefined);
  assert.equal(loadLinkChoiceRationale({ ...selection, openings: selection.openings.map(o => ({ ...o, active: true })) }, refs), undefined);
  assert.equal(loadLinkChoiceRationale(selection, refs.slice(0, 1)), undefined);
  const fall: LoadLinkFacts = { ...placement, kind: 'settle', actor: [13, 14, 15, 16], point: undefined,
    command: 2, openings: placement.openings.map(o => ({ ...o, present: true, symbolPixels: 4 })) };
  assert.match(read(fall).check, /approaches.*or.*transfers through.*pixel \(36, 8\)/);
  const landing: LoadLinkFacts = { ...fall, crossed: true, target: fall.landing!, actor: [28, 4, 30, 6] };
  assert.match(read(landing).check, /toward the floor/);
  assert.equal(loadLinkChoiceRationale({ ...landing, actor: [28, 9, 30, 11] }, refs), undefined);
});

test('picking up a free load does not establish that the passage opens', () => {
  const take: LoadLinkFacts = { ...selection, kind: 'take', use: selection.target, target: [10, 12, 12, 14],
    loads: [[10, 12, 12, 14]], needsLoad: [[7, 15, 12, 15]], passage: [17, 10, 19, 15], landing: undefined, openings: [] };
  assert.match(read(take).check, /carries the load/);
  assert.doesNotMatch(read(take).check, /open/);
  assert.equal(loadLinkChoiceRationale({ ...take, held: true }, refs), undefined);
  assert.equal(loadLinkChoiceRationale({ ...take, loads: [] }, refs), undefined);
  const drop: LoadLinkFacts = { ...take, kind: 'drop', held: true, loads: [], target: take.needsLoad[0]!, occupied: [[1, 15, 4, 15]] };
  assert.match(read(drop).check, /load occupies.*passage.*is open.*stays occupied/);
  assert.doesNotMatch(read({ ...drop, needsLoad: [drop.target, [20, 15, 25, 15]] }).check, /is open/);
  assert.equal(loadLinkChoiceRationale({ ...drop, held: false }, refs), undefined);
  assert.equal(loadLinkChoiceRationale({ ...drop, actor: [1, 12, 3, 14] }, refs), undefined);
});

test('approaching an exit requires the retained support and a visible passage, or a supported landing', () => {
  const walk: LoadLinkFacts = { ...selection, kind: 'walk', command: 3, point: undefined, target: [1, 11, 3, 14],
    goal: [1, 11, 3, 14], openings: [], occupied: [[15, 15, 18, 15]], passage: [4, 11, 5, 14], open: true, landing: undefined };
  assert.match(read(walk).why, /passage.*is open.*Left/);
  assert.equal(loadLinkChoiceRationale({ ...walk, command: 4 }, refs), undefined);
  assert.equal(loadLinkChoiceRationale({ ...walk, open: false }, refs), undefined);
  assert.equal(loadLinkChoiceRationale({ ...walk, occupied: [] }, refs), undefined);
  const landed: LoadLinkFacts = { ...walk, occupied: [], passage: undefined, landing: [6, 15, 14, 15], crossed: true };
  assert.match(read(landed).why, /landing.*supports the moving piece/);
  assert.equal(loadLinkChoiceRationale({ ...landed, crossed: false }, refs), undefined);
});
