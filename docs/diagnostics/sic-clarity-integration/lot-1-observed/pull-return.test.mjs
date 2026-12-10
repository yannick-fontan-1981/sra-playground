import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { test } from 'node:test';
import { createGunzip } from 'node:zlib';
import { pullReturn } from './pull-return.ts';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';

// The receipt is compact JSON. Verify its exact digest and retain only the
// five examples needed here, without expanding the complete campaign in memory.
const path=new URL('../../sic-clarity-lot-1/native-9cd99f85/SS03-source-proof.json.gz',import.meta.url);
const zip=createReadStream(path), digest=createHash('sha256'), cases=new Map();
zip.on('data',chunk=>digest.update(chunk));
const start='{"kind":"action","sequence":';
let buffer='';
for await(const chunk of zip.pipe(createGunzip()).setEncoding('utf8')){
  buffer+=chunk;
  const first=buffer.indexOf(start);
  if(first<0) continue;
  if(!cases.size && first>0) assert.ok(buffer.includes('9cd99f85155c81c634eeffa58b0069ca8324604b'));
  buffer=buffer.slice(first);
  let cut;
  while((cut=buffer.indexOf(start,start.length))!==-1){
    const raw=buffer.slice(0,cut-1);
    buffer=buffer.slice(cut);
    const sequence=parseInt(raw.slice(start.length),10);
    if(![343,399,400,483,484].includes(sequence) || !raw.includes('"publicBefore"')) continue;
    const row=JSON.parse(raw);
    assert.equal(row.choice.capturedAt.sequence,sequence-1);
    assert.equal(row.receipt.sequence,sequence);
    for(const [ref,board] of [[row.choice.capturedAt.observationRef,row.publicBefore],
      [row.receipt.nativeCheck.observationRef,row.publicAfter]]){
      const hash=createHash('sha256').update(JSON.stringify(board.frame)).digest('hex');
      assert.ok(ref.endsWith(hash.slice(0,16)));
    }
    cases.set(sequence,row);
  }
}
assert.equal(digest.digest('hex'),'5f7359d669a39e459157c9fe0c677ce23926ac664756a7273d70c8fb4213fc29');
assert.equal(cases.size,5);
const sample=n=>structuredClone(cases.get(n));
const read=x=>pullReturn(x.choice.facts,x.publicBefore,x.publicAfter);
const words=x=>resolutionSentence(read(x).clause);

test('the release precedes the two visible shutter changes, without claiming a crossing',()=>{
  const x=sample(343), result=read(x), f=result.facts;
  assert.ok(isReasoningClause(result.clause));
  assert.equal(f.actor,'20,23');
  assert.equal(f.actorFrame,2);
  assert.equal(f.controls.find(c=>c.mark==='20,29').index,2);
  assert.deepEqual(f.shifts,[{index:2,from:['20,29'],to:['20,26'],dx:0,dy:-3}]);
  assert.deepEqual(f.released,['20,29']);
  assert.deepEqual(f.changes.map(c=>[c.at,c.closed,c.index+1]),[['35,17',true,4],['26,29',false,4]]);
  assert.match(words(x),/row 10, column 9 opened in frame 4/);
  assert.doesNotMatch(words(x),/crossed/);
  assert.equal(read(sample(399)).facts.changes.length,2);
  assert.equal(read(sample(400)).facts.changes.length,2);
});

test('a packed row translates left before one body moves up, verified on intermediate images',()=>{
  const x=sample(483), result=read(x), f=result.facts;
  assert.ok(isReasoningClause(result.clause));
  assert.equal(f.actor,'35,32');
  assert.equal(f.actorFrame,0);
  assert.equal(f.controls.find(c=>c.mark==='20,29').index,3);
  assert.deepEqual(f.shifts.map(m=>[m.index+1,m.dx,m.dy,m.from.length]),[[4,-3,0,6],[7,0,-3,1]]);
  assert.deepEqual(f.shifts[1].from,['26,29']);
  assert.deepEqual(f.shifts[1].to,['26,26']);
  assert.deepEqual(f.held,['20,29']);
  assert.deepEqual(f.changes.map(c=>[c.at,c.closed,c.index+1]).sort(),
    [['26,29',true,7],['35,17',false,5],['38,29',true,4]]);
  assert.deepEqual(read(sample(484)).facts.held,['20,29']);
  assert.match(words(x),/leftward movement of 6 pieces/);
});

test('no predicted movement, circuit result or future crossing is needed',()=>{
  for(const x of cases.values()){
    const f=x.choice.facts, prior={before:f.before,marks:f.marks,goal:f.goal,grid:f.grid};
    assert.deepEqual(pullReturn(prior,x.publicBefore,x.publicAfter),read(x));
  }
});

test('reject a missing intermediate image, an obscured stamp, or a mismatched start',()=>{
  const missing=sample(483);
  missing.publicAfter.frames.splice(1,1);
  assert.equal(read(missing),undefined);
  const broken=sample(343);
  broken.publicAfter.frame[30][27]=broken.publicAfter.frames.at(-1)[30][27]=2;
  assert.equal(read(broken),undefined);
  const wrong=sample(343);
  wrong.choice.facts.before.actor=wrong.choice.facts.before.bodies[0];
  assert.equal(read(wrong),undefined);
});

test('the returned facts survive palette permutation',()=>{
  for(const n of [343,483]){
    const x=sample(n), original=read(x);
    const paint=frame=>frame.map(row=>row.map(ink=>(ink+7)%16));
    for(const b of [x.publicBefore,x.publicAfter]){
      b.frame=paint(b.frame);
      b.frames=b.frames.map(paint);
    }
    assert.deepEqual(read(x),original);
  }
});

test('report stationary pieces only if the centres stay fixed throughout the return',()=>{
  for (const n of [399,400,484]) {
    assert.equal(read(sample(n)).facts.stationary,true);
    assert.match(words(sample(n)),/movable pieces stayed in place/);
  }
  assert.match(words(sample(484)),/control at row 10, column 7 remained held/);
  for (const n of [343,483]) {
    assert.equal(read(sample(n)).facts.stationary,false);
    assert.doesNotMatch(words(sample(n)),/movable pieces stayed in place/);
  }
});
