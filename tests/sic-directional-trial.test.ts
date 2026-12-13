import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { captureReading, trialCandidate } from '../src/sic/decision-reading.ts';
import { directionalTrial } from '../src/sic/directional-trial.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const proof=JSON.parse(gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/REGN-source-proof.json.gz')).toString());
const sample=n=>structuredClone(proof.examples[n-1]);
const read=x=>captureReading(x.choice,x.receipt,x.publicBefore.frame,x.publicAfter.frame,x.publicAfter.frames);
const show=(x,key)=>renderSentence(read(x).trial[key],x.publicBefore.palette);

test('A replayed transition prepares a different experiment, with distance measured before dispatch',()=>{
  const x=sample(126);
  assert.match(show(x,'reason'),/5 known steps.*Right.*Left/);
  assert.match(show(x,'result'),/4 known steps.*Right/);
  const last=sample(16);
  assert.match(show(last,'result'),/can test Right/);
  for(const change of [
    y=>y.receipt.nativeCheck.matched=false,
    y=>y.receipt.nativeCheck.boardFingerprint='0000000000000000',
    y=>y.publicAfter.frame[0][0]++,
    y=>y.receipt.nativeCheck.observationRef=undefined,
    y=>y.receipt.toLevel++,
    y=>y.publicAfter.frames=[]
  ]){
    const y=structuredClone(x); change(y);
    assert.deepEqual(read(y).trial.reason,read(x).trial.reason);
    assert.deepEqual(read(y).trial.expectation,read(x).trial.expectation);
    assert.equal(read(y).trial.result,undefined);
  }
});
test('Two commands with different counts require consistent comparison evidence',()=>{
  const x=sample(95);
  assert.match(show(x,'reason'),/Right has 2.*Left has 3/);
  assert.match(show(x,'result'),/Direct control remains unconfirmed/);
  for (const change of [y=>y.choice.facts.comparison.witnessedReturns++,
    y=>y.choice.facts.comparison.nearestAlternatives[0].returns++,
    y=>y.choice.evidence.pop(),y=>y.receipt.command=3]) {
    const y=structuredClone(x);change(y);assert.equal(read(y)?.trial,undefined);
  }
  const fields={gameCode:'REGN',field:'reason',choice:x.choice,knownEvidence:new Set(x.choice.evidence),palette:x.publicBefore.palette};
  assert.ok(trialCandidate(fields,read(x)));
  fields.knownEvidence.clear();assert.equal(trialCandidate(fields,read(x)),undefined);
});
test('Symmetric shapes are ambiguous. The ranking survives without a visual claim',()=>{
  const {choice}=sample(1);
  const rows=Array.from({length:14},()=>Array(16).fill(0));
  for (const dx of [1,8]) for(const [x,y] of [[0,0],[1,0],[0,1],[0,2]])rows[y+1][x+dx]=7;
  const r=directionalTrial(choice,{id:3},rows);
  assert.ok(r.reason);assert.equal(r.expectation,undefined);assert.equal(r.result,undefined);
});
test('Reordered vertical controls transfer to new shapes and palette positions',()=>{
  for(const [id,rival,ink,dx,dy,leg] of [[1,2,9,4,2,1],[2,1,8,7,4,-1]]) {
    const x=sample(1);
    x.choice.facts={command:'ACTION'+id,available:['ACTION'+id,'ACTION'+rival]};
    const rows=Array.from({length:16},()=>Array(16).fill(0));
    for(const [i,j] of [[0,0],[leg,0],[0,1],[0,2]]) rows[dy+j][dx+i]=ink;
    const read=directionalTrial(x.choice,{id},rows);
    assert.match(renderSentence(read.reason),id===1?/Up.*Down/:/Down.*Up/);
    assert.match(renderSentence(read.expectation,x.publicBefore.palette),id===1?/blue shape/:/red shape/);
  }
});
