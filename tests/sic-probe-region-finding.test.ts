import test from 'node:test';
import assert from 'node:assert/strict';
import { probeRegionFinding } from '../src/sic/probe-region-finding.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const before = [[0,0,0],[0,1,0],[1,0,1]], after = [[2,2,0],[0,1,0],[1,0,4]];
const command = 'ACTION3';
const receipt = {
  command:3, fromLevel:1, toLevel:1, changes:{ totalPixels:3, regionCount:2 },
  nativeCheck:{ observationRef:'b', observationFacts:{
    schema:'sic.input-return.v1', beforeRef:'a', afterRef:'b', command, changedPixels:3,
    changedRegions:2, frames:1, changedFrames:1, otherInputs:1,
    commandsBefore:[command], commandsAfter:[command], sameCommands:true
  } }
} as unknown as DirectionalReturn;
const decision = (framed: boolean) => ({
  criterion:framed ? 'frames.identify_unmeasured_rigid_control' : 'input.encounter_order.input_order',
  capturedAt:{ observationRef:'a', level:1 },
  facts:framed ? { priorEdit:{}, input:command, model:{ pair:{ sites:[[0,0,2,0],[0,2,2,2]] } } }
    : { comparison:{probe:command}, depth:0 }
}) as unknown as CapturedChoiceRationale;

test('settled regions and isolated replacement require matching evidence', () => {
  const c = decision(false);
  const finding = probeRegionFinding(c, receipt, {before,after});
  assert.ok(finding);
  assert.match(renderSentence(finding), /2 connected pixels changed between pixel \(1, 1\) and pixel \(2, 1\).*Pixel \(3, 3\) changed from/);
  assert.equal(probeRegionFinding(c, receipt, {before,after:before}),undefined);
  assert.equal(probeRegionFinding(c, {...receipt,command:4}, {before,after}),undefined);
});
test('a local redraw leaves motion unconfirmed and a second change defeats that reading', () => {
  const c = decision(true);
  assert.equal(probeRegionFinding(c,receipt,{before,after}),undefined);
  const finding = probeRegionFinding(c,{...receipt,changes:{...receipt.changes!,totalPixels:2, regionCount:1}},
    {before,after:[after[0]!,before[1]!,before[2]!]});
  assert.ok(finding);
  assert.match(renderSentence(finding),/Left changed the pattern.*pattern at pixel \(1, 3\) stayed unchanged.*movement of a piece remains unconfirmed/);
});
