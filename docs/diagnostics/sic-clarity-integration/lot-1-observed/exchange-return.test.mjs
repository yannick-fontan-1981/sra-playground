import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exchangeReturn, trialReturn} from './exchange-return.ts';
import {isReasoningClause} from '../../../../src/sic/reasoning-english.ts';
import {resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const path=new URL('../../sic-clarity-lot-1/native-9cd99f85/SS04-source-proof.json.gz',import.meta.url);
const zip=readFileSync(path);
assert.equal(hash(zip),'e981d8464de597d5edc0c03a7ddf031ba0598ec2760f517f34f67a277c7e2396');
const rows=JSON.parse(gunzipSync(zip));
assert.equal(rows.sourceSha,'9cd99f85155c81c634eeffa58b0069ca8324604b');
function sample(n) {
  const x=structuredClone(rows.examples[n-1]);
  assert.equal(x.sequence,n);
  assert.equal(x.choice.capturedAt.sequence,n-1);
  for (const [ref,board] of [[x.choice.capturedAt.observationRef,x.publicBefore],
    [x.receipt.nativeCheck.observationRef,x.publicAfter]]) {
    assert.ok(ref.endsWith(hash(JSON.stringify(board.frame)).slice(0,16)));
  }
  return x;
}
const read=x=>{
  const {before,doors,exit,pressureTarget}=x.choice.facts;
  return exchangeReturn({before,doors,exit,pressureTarget},x.publicBefore,x.publicAfter);
};
const loss=x=>trialReturn(x.command.id,x.publicBefore,x.publicAfter);
function words(r) {
  assert.ok(isReasoningClause(r.clause));
  return resolutionSentence(r.clause);
}

test('a transient rotated pattern after the exploration is not an arrival or a completed level',()=>{
  const x=sample(130), r=loss(x);
  assert.deepEqual(r.facts,{from:'17,17',at:'23,17',frameIndex:2,rotation:3});
  assert.match(words(r),/Frame 3 .*pixel \(18, 18\).*pixel \(24, 18\).*quarter turn.*final frame.*SIC lost this trial after Right\./);
  assert.doesNotMatch(words(r),/reset|completed|because|exit/i);
  x.publicAfter.state='NOT_FINISHED';
  assert.equal(loss(x),undefined);
  const y=sample(130);
  y.publicAfter.frames.splice(2,1);
  assert.equal(loss(y),undefined);
});

test('the first step after the recovery only uses its own pair of boards',()=>{
  const x=sample(131);
  delete x.choice.facts.step;
  const r=read(x);
  assert.equal(r.facts.from,'14,14');
  assert.equal(r.facts.at,'14,17');
  assert.equal(words(r),'The controlled piece moved from pixel (15, 15) to pixel (15, 18). The movable pieces stayed in place.');
});

test('the approach, the contact and the remote pattern have separate witnesses',()=>{
  const approach=read(sample(363)), contact=read(sample(364));
  assert.equal(approach.facts.pressure,false);
  assert.deepEqual(approach.facts.changes,[]);
  assert.equal(contact.facts.pressure,true);
  assert.equal(contact.facts.arrived,0);
  assert.deepEqual(contact.facts.changes,[{key:'47,29',frameIndex:6}]);
  assert.match(words(contact),/onto the control at pixel \(9, 42\).*Frame 7 .*pixel \(48, 30\)/);
  assert.doesNotMatch(words(contact),/opened|bridge|foothold|caused/i);
  const x=sample(364);
  x.publicAfter.frame[30][48]=x.publicAfter.frames.at(-1)[30][48]=x.publicBefore.frame[30][48];
  assert.deepEqual(read(x).facts.changes,[]);
});

test('confirm both controls from stable masks and refuse the crossing if a holder changed',()=>{
  assert.deepEqual(read(sample(438)).facts.held,['14,32','17,38']);
  assert.match(words(read(sample(438))),/open passage.*pixel \(15, 33\).*pixel \(18, 39\) remained held/);
  assert.deepEqual(read(sample(442)).facts.held,['50,8']);
  const x=sample(438);
  x.publicAfter.frame[33][15]=x.publicAfter.frames.at(-1)[33][15]=0;
  assert.equal(read(x),undefined);
  const y=sample(438);
  y.choice.facts.doors['44,38'].open=y.choice.facts.doors['44,38'].shut;
  assert.equal(read(y),undefined);
});

test('a win cannot substitute for an independently located exit arrival',()=>{
  const r=read(sample(443));
  assert.equal(r.facts.at,'50,47');
  assert.match(words(r),/exit at pixel \(51, 48\).*confirmed level completion/);
  const x=sample(443);
  x.publicAfter.frame=x.publicAfter.frames[0]=x.publicBefore.frame;
  assert.equal(read(x),undefined);
  const y=sample(443);
  y.publicAfter.level++;
  assert.equal(read(y),undefined);
  const z=sample(443);
  z.publicAfter.levelsCompleted--;
  assert.equal(read(z),undefined);
});

test('palette remapping preserves the measurements and duplicate markers stop the report',()=>{
  const x=sample(364);
  const recolor=rows=>rows.map(row=>row.map(n=>(n+7)%16));
  for (const b of [x.publicBefore,x.publicAfter]) {
    b.frame=recolor(b.frame);
    b.frames=b.frames.map(recolor);
  }
  assert.deepEqual(read(x),read(sample(364)));
  const y=sample(131);
  for (const frame of [y.publicAfter.frame,...y.publicAfter.frames]) {
    for (let i=0;i<3;i++) frame[2+i].splice(2,3,...frame[17+i].slice(14,17));
  }
  assert.equal(read(y),undefined);
});

test('a changed piece mask prevents the claim that all other pieces stayed in place',()=>{
  for (const n of [131,363,438,442]) {
    assert.equal(read(sample(n)).facts.stationary,true);
    assert.match(words(read(sample(n))),/movable pieces stayed in place/);
  }
  const x=sample(131);
  const [a,b]=x.choice.facts.before.pieces[0].split(',').map(Number);
  x.publicAfter.frame[b][a]=x.publicAfter.frames.at(-1)[b][a]=(x.publicBefore.frame[b][a]+1)%16;
  assert.equal(read(x).facts.stationary,false);
  assert.doesNotMatch(words(read(x)),/movable pieces stayed in place/);
  assert.equal(read(sample(364)).facts.stationary,false);
});
