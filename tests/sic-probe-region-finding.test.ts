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

test('a recalled direction can match an entire mask without proving control', () => {
  const c = {...decision(false),criterion:'panel.recheck_prior_level_direction',
    facts:{ command:{action_ref:command}, source:{recalledDirection:{inputs:[command]}} }};
  const a=[[1,1,0,0],[0,0,0,0],[0,0,0,0]], b=[[2,2,0,0],[0,0,0,0],[0,0,1,1]];
  const r={...receipt,changes:{...receipt.changes!,totalPixels:4,regionCount:2}};
  const finding=probeRegionFinding(c,r,{before:a,after:b});
  assert.ok(finding);
  assert.match(renderSentence(finding),/2 pixels below and 2 pixels to the right.*Direct control remains unconfirmed/);
  assert.equal(probeRegionFinding(c,r,{before:a,after:[b[0]!,[0,0,0,1],[0,0,0,1]]}),undefined);
  assert.equal(probeRegionFinding(c,{...r,command:1},{before:a,after:b}),undefined);
});

test('four separate edits outside both patterns do not demonstrate movement', () => {
  const a=Array.from({length:5},()=>[0,0,0,0,0]);
  const b=a.map(r=>[...r]);
  for (const y of [1,3]) for (const x of [0,4]) b[y]![x]=1;
  const r={...receipt,changes:{...receipt.changes!,totalPixels:4,regionCount:4}};
  const finding=probeRegionFinding(decision(true),r,{before:a,after:b});
  assert.ok(finding);
  assert.match(renderSentence(finding),/4 separate regions. Both patterns stayed unchanged/);
  b[1]![0]=0; b[0]![0]=1;
  assert.equal(probeRegionFinding(decision(true),r,{before:a,after:b}),undefined);
});

import { regionRecorder, validRestoration } from '../src/sic/restored-regions.ts';
test('restore separate components only along an uninterrupted chain of exact reversed edits', () => {
  const ref = (i:number) => 'source:epoch:4:revision:'+i+':frame:ab';
  const at = (i:number, pixels:number, groups:number) => ({
    command:'ACTION'+i, beforeRef:ref(i), afterRef:ref(i+1), sameCommands:true, changedRegions:groups, changedPixels:pixels
  });
  const a = [[0,1,0,3,4,0,0]], b = [[2,2,0,1,1,0,0]], c = [[2,2,0,1,1,0,2]];
  const d = [[0,1,0,1,1,0,2]], e = [[0,1,0,3,4,0,2]];
  const record = regionRecorder();
  assert.equal(record(at(1,4,2),a,b),undefined);
  assert.equal(record(at(2,1,1),b,c),undefined);
  const first = record(at(3,2,1),c,d)!;
  assert.deepEqual(first.refs,[ref(1),ref(2),ref(3)]);
  assert.ok(validRestoration(first,ref(3),{box:[0,0,1,0],pixels:2},c,d));
  assert.ok(!validRestoration(first,ref(3),{box:[0,0,1,0],pixels:2},c,[[1,0,0,1,1,0,2]]));
  const last = record(at(4,2,1),d,e)!;
  assert.deepEqual(last.box,[3,0,4,0]);
  assert.equal(last.original,'ACTION1');
  const stale = regionRecorder();
  stale(at(1,4,2),a,b);
  assert.equal(stale(at(3,2,1),c,d),undefined);
  const partial = regionRecorder();
  partial(at(1,4,2),a,b);
  const partialBoard = [[0,2,0,1,1,0,0]];
  assert.equal(partial(at(2,1,1),b,partialBoard),undefined);
  assert.equal(partial(at(3,1,1),partialBoard,[[0,1,0,1,1,0,0]]),undefined);
});
