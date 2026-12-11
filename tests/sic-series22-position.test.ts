import test from 'node:test';
import assert from 'node:assert/strict';
import { latticeChoiceRationale, type LatticeChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { metricChoiceRationale, type MetricChoiceFacts } from '../src/sic/choice-progress-rationales.ts';
import { patternLayoutRationale, type PatternLayoutFacts } from '../src/sic/choice-structure-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const evidence = ['fixture:epoch:1:revision:1:frame:beef'];
test('The next marker forecast is distinct from a later pause and from the cursor', () => {
  const f: LatticeChoiceFacts = { phase: 'rendezvous', at: [2,5], landing: [5,5], target: [11,8],
    targetKind: 'mobile', prepared: false, cycle: { positions: [[2,2],[5,2],[11,8],[11,8]], phase: 0 },
    timing: { turns: 2, markerNext: [5,2] } };
  const expected = () => renderSentence(latticeChoiceRationale(f, evidence).expected!);
  assert.match(expected(), /cursor moves from row 6, column 3 to row 6, column 6.*moving marker appears at row 3, column 6/);
  f.timing!.markerNext = f.target;
  assert.doesNotMatch(expected(), /row 9|appears/);
  f.landing = null;
  f.at = f.target;
  f.prepared = true;
  assert.match(expected(), /slot of the counter fills.*contact at row 9, column 12 remains active/);
  assert.equal(latticeChoiceRationale(f, []).expected, undefined);
});

test('Selection and transfer use measured row order and test the projected exposed layer', () => {
  const f: MetricChoiceFacts = { selection: true, known: false, index: 1, origin: 0, destination: 1,
    before: ['1','empty'], after: ['1','empty'], effectAfter: ['empty','1'], plannedTransfer: {},
    sourceColor: '1', requiredColor: '1', exposedRequired: true, filledRequired: true,
    futureDestination: 1, futureRequired: '1', scale: [1,1], cost: 2, candidates: [],
    target: {}, transition: {}, route: [], obligations: {}, nextPrimitive: {}, empty: 'empty',
    uncoveredSupplier: null, model: {}, cells: [{ left: 2, top: 6, right: 4, bottom: 8 }, { left: 2, top: 1, right: 4, bottom: 3 }] };
  const expected = () => renderSentence(metricChoiceRationale(f, evidence)!.expected!);
  assert.match(expected(), /outline.*row 2, column 1.*all pieces stay in place/);
  f.selection = false;
  f.after = f.effectAfter;
  assert.match(expected(), /reaches row 1, column 1.*cell at row 2, column 1 is empty/);
  f.after = f.effectAfter = ['2','1'];
  assert.match(expected(), /appears at row 2, column 1/);
  f.after = ['2','empty'];
  assert.equal(metricChoiceRationale(f, evidence)?.expected, undefined);
});

test('Uncovering a stack checks the source without presupposing a hidden color', () => {
  const f: PatternLayoutFacts = { intent: 'uncover', selected: false, color: 2, from: [2,3], next: [1,3],
    goal: [0,3], routeLength: 2, stack: true, knownBuried: false, goals: {} };
  assert.match(renderSentence(patternLayoutRationale(f,evidence).expected!), /outline.*row 4, column 3.*stay in place/);
  f.selected = true;
  assert.equal(patternLayoutRationale(f,evidence).expected, undefined);
  f.controlRef = evidence[0];
  assert.match(renderSentence(patternLayoutRationale(f,evidence).expected!), /reaches row 4, column 2.*whether a lower piece appears at row 4, column 3/);
});
