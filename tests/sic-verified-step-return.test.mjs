import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureChoiceReturn } from '../src/sic/measure-choice-return.ts';
import { verifiedStep } from '../src/sic/verified-step-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const read = (sha,code,number) => JSON.parse(gunzipSync(readFileSync(
  'docs/diagnostics/sic-clarity-lot-1/native-'+sha+'/'+code+'-source-proof.json.gz'))).examples[number-1];
const run = e=>verifiedStep(e.choice,e.receipt,e.publicBefore,e.publicAfter);
for (const [sha,code,number,pattern] of [
  ['42e7cd34','ETAG',131,/same surface/],['17ead5ea','FITE',34,/4 remaining rounds/],
  ['0ebd49b4','GORI',29,/unconfirmed/],['1cbf184b','HOLE',43,/lower edge/],
  ['42e7cd34','CD82',21,/55 remaining mismatches/],['73aa8ed0','ISOS',7,/228 pixels/],
  ['17ead5ea','EVAS',86,/vertical stripes/],
]) test(code+' records an independent scoped measurement',()=>{
  const e=read(sha,code,number),out=run(e);
  assert.ok(out);
  const text=resolutionSentence(out.clause,e.palette,e.choice);
  assert.match(text,pattern);
  const old=e.publicAfter.frames;
  e.publicAfter.frames=[];
  assert.equal(run(e),undefined);
  e.publicAfter.frames=old;
  if(e.officialCompletion){
    e.publicAfter.frames=old.map(()=>e.publicAfter.frame);
    if(e.publicAfter.level!==e.publicBefore.level)assert.equal(run(e),undefined);
  } else {
    e.receipt.nativeCheck.reason='unrelated';
    assert.equal(run(e),undefined);
  }
});
test('Neither a stale revision nor a reset may corroborate a movement',()=>{
  const e=read('9cd99f85','SP80',82),r=e.receipt;
  r.publicBoundary={fromState:e.publicBefore.state,state:e.publicAfter.state,completed:e.publicBefore.levelsCompleted,total:e.publicAfter.levelsCompleted};
  const boards={before:e.publicBefore.frame,after:e.publicAfter.frame,frames:e.publicAfter.frames};
  assert.ok(measureChoiceReturn(r,e.choice,false,boards));
  assert.equal(measureChoiceReturn({...r,sequence:r.sequence+1},e.choice,false,boards),undefined);
  assert.equal(measureChoiceReturn({...r,restart:{}},e.choice,false,boards),undefined);
  assert.equal(measureChoiceReturn({...r,nativeCheck:{...r.nativeCheck,observationRef:e.choice.capturedAt.observationRef}},e.choice,false,boards),undefined);
  assert.equal(measureChoiceReturn(r,e.choice,true,boards),undefined);
});
test('An unchanged point in the selected region prevents the whole-region claim',()=>{
  const e=read('1cbf184b','HOLE',43),[x,y]=e.choice.facts.regionAnchor;
  e.publicAfter.frame[y][x]=e.publicBefore.frame[y][x];
  e.publicAfter.frames.at(-1)[y][x]=e.publicBefore.frame[y][x];
  assert.equal(run(e),undefined);
});
test('Both measurements are necessary for the counter and the step',()=>{
  for(const [sha,code,n] of [['42e7cd34','ETAG',131],['17ead5ea','FITE',34]]){
    const e=read(sha,code,n);
    e.receipt.nativeCheck.matched=false;
    assert.equal(run(e),undefined);
  }
});

import { materialStep } from '../src/sic/choice-material-step.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { physicalReturn } from '../src/sic/physical-returns/index.ts';
test('a single stationary piece keeps its own location, never a collective statement',()=>{
  const e=read('9cd99f85','SS04',52);
  const run=()=>physicalReturn(e.choice,e.command,e.publicBefore,e.publicAfter);
  const measured=run();
  assert.equal(measured.facts.stationaryAt,'17,23');
  assert.match(renderSentence(measured.clause),/The movable piece stayed at pixel \(18, 24\)/);
  e.publicAfter.frames[0][23][17]=-1;
  assert.ok(!run()?.facts.stationaryAt);
});
test('the controlled piece can clear the crossing before the guard returns',()=>{
  const e=read('7deb0a6a','TU93',175), f=e.choice.facts;
  const draft=step=>materialStep({...f,command:step.input,guardState:step},e.choice.evidence);
  const before=structuredClone(f.guardState);
  const result=draft(before);
  assert.ok(result);
  assert.match(renderSentence(result.why),/should reach the passage/);
  assert.doesNotMatch(renderSentence(result.why),/keep .*open/);
  assert.deepEqual(before,f.guardState);
  assert.equal(draft({...before,expected:before.to}),undefined);
  assert.equal(draft({...before,input:'ACTION2'}),undefined);
});
test('the copy and reference are separate locations with the same content',()=>{
  const e=read('42e7cd34','CD82',21);
  const text=resolutionSentence(run(e).clause,e.palette,e.choice);
  assert.match(text,/surface at pixel \(32, 39\) matches the reference at pixel \(8, 8\) in all 100 pixels/);
  e.publicBefore.frame[3][3]=-1;
  assert.equal(run(e),undefined);
});
