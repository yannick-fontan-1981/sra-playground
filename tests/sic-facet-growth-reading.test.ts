import test from 'node:test';
import assert from 'node:assert/strict';
import { facetGrowthReading } from '../src/sic/facet-growth-reading.ts';
import { facetGrowthRationale } from '../src/sic/choice-facet-growth-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function stack(x: number, top: number, wall: number) {
  const before = Array.from({length: 9}, () => Array<number>(11).fill(0));
  const mask: [number,number,number][] = [];
  for (const i of [0,1]) {
    before[5]![x+i] = before[5]![9+i] = top;
    before[6]![x+i] = before[6]![9+i] = wall;
    before[1]![9+i] = top;
    before[2]![9+i] = wall;
    before[3]![9+i] = wall;
    for (const y of [3,5]) mask.push([x+i,y,top], [x+i,y+1,wall]);
  }
  const after = structuredClone(before);
  for (const [u,v,c] of mask) after[v]![u] = c;
  const observationRef = 'trial:epoch:2:revision:4:frame:0011223344556677';
  const rationale = facetGrowthRationale({
    strategy: 'repeat_verified_extension', compound: true, empty: false, side: false,
    knownSide: false, covered: false, rise: null, remainingUnits: 2, prefix: 1,
    destination: [0,-2], placements: [[0,0],[0,-2],[0,-4]],
    support: {bbox:[x,5,x+1,5], palette_value:top, mask:[[0,0],[1,0]], area:2},
    click:[x,5], faceBox:[x,5,x+1,5], faceColor:top, exampleBox:[9,5,10,6],
    referenceBox:[9,1,10,3], worldBox:[0,0,8,8], expectedColoredPixels:mask
  }, [observationRef,'trial:epoch:1:revision:2:frame:0123456789abcdef']);
  const choice = captureChoiceRationale(rationale, {observationRef, sequence:3, level:2, stepIndex:0});
  assert.ok(choice);
  return {choice, command:{id:6, data:{x,y:5}}, before, after};
}

test('a complete projected face follows its support across changes of position and ink', () => {
  for (const [x,top,wall] of [[2,1,2],[5,6,4]] as const) {
    const {choice,command,before,after} = stack(x,top,wall);
    const intent = facetGrowthReading(choice,command,before);
    const observed = facetGrowthReading(choice,command,before,after);
    assert.ok(intent?.reason && intent.expectation && observed?.result);
    assert.equal(intent.result,undefined);
    assert.equal(observed.expectation,undefined);
    for (const clause of [intent.reason,intent.expectation,observed.result]) assert.ok(isReasoningClause(clause));
    assert.ok(renderSentence(intent.expectation).includes('pixel ('+(x+1)+', 4)'));
    assert.match(renderSentence(observed.result),/4 pixels changed/);
    assert.equal(facetGrowthReading(choice,{id:6,data:{x:x+1,y:5}},before),undefined);
    // The expected face still appears, but an unrelated part of the assembly disappeared.
    after[6]![x] = 0;
    assert.equal(facetGrowthReading(choice,command,before,after),undefined);
    assert.deepEqual(facetGrowthReading(choice,command,before),intent);
  }
});

test('unplanned color, changed reference and partial stencil cannot validate a shape', () => {
  const {choice,command,before,after} = stack(3,1,2);
  const extra = structuredClone(after);
  extra[2]![1] = 1;
  assert.equal(facetGrowthReading(choice,command,before,extra),undefined);
  after[1]![9] = 0;
  assert.equal(facetGrowthReading(choice,command,before,after),undefined);
  const partial = {...choice, facts:{...choice.facts,
    expectedColoredPixels:(choice.facts.expectedColoredPixels as number[][]).slice(1)}};
  assert.equal(facetGrowthReading(partial,command,before),undefined);
  before[5]![3] = 0;
  assert.equal(facetGrowthReading(choice,command,before),undefined);
});
