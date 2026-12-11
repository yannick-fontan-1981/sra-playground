import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { contactReturn } from './contact-return.ts';
import { hasBoundWording, isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';

const sha = bytes=>createHash('sha256').update(bytes).digest('hex');
const raw = readFileSync(new URL('../../sic-clarity-lot-1/native-7deb0a6a/SWCH-source-proof.json.gz',import.meta.url));
assert.equal(sha(raw),'8670a83bff2ca1fb5b927d00da07a85cccdd1a88fcbc4f61960108f62c87b353');
const proof=JSON.parse(gunzipSync(raw));
assert.equal(proof.sourceSha,'7deb0a6a133a1f3c46a687d790820b761a2ea9c2');
const row=n=>structuredClone(proof.examples[n-1]);
const read=x=>contactReturn(x.choice.facts,x.command.id,x.publicBefore,x.publicAfter);
const render=x=>resolutionSentence(read(x).clause);
const hash=frame=>sha(JSON.stringify(frame)).slice(0,16);

test('bind each observation to the retained command and exclude all projected positions',()=>{
  for(const n of [160,162,168]){
    const x=row(n), measured=read(x);
    assert.equal(x.choice.capturedAt.sequence,n-1);
    assert.equal(x.receipt.sequence,n);
    assert.ok(x.choice.capturedAt.observationRef.endsWith(hash(x.publicBefore.frame)));
    assert.ok(x.receipt.nativeCheck.observationRef.endsWith(hash(x.publicAfter.frame)));
    assert.ok(isReasoningClause(measured.clause));
    assert.ok(hasBoundWording(measured.clause));
    const {origin,contact,darkProbe,roomIntent,freeCapacity}=x.choice.facts;
    x.choice.facts={origin,contact,darkProbe,roomIntent,freeCapacity};
    delete x.receipt;
    assert.deepEqual(read(x),measured);
  }
});

test('dark access follows the whole piece, a meter change does not move it',()=>{
  const first=row(160),second=row(162);
  assert.deepEqual(read(first).facts,{from:[19,27],at:[19,32],step:[19,32],side:5,stationary:false,inkPixels:24,frameIndex:0});
  assert.match(render(first),/Down moved the controlled piece from pixel \(20, 28\) onto the unlit tile at pixel \(20, 33\). SIC can use this tile in a route/);
  assert.deepEqual(read(second).facts,{from:[19,37],at:[19,37],step:[14,37],side:5,stationary:true,inkPixels:24,frameIndex:0});
  assert.match(render(second),/stayed at pixel \(20, 38\). Left did not move it onto the unlit tile at pixel \(15, 38\)/);
  for(const x of [first,second])assert.doesNotMatch(render(x),/light|room|slot/);
  first.command.id=3;
  assert.equal(read(first),undefined);
});

test('a stationary piece, a switched marker, a newly visible room and a changed pip are separate witnesses',()=>{
  const x=row(168),f=read(x).facts;
  assert.equal(f.stationary,true);
  assert.deepEqual(f.room.box,[34,2,58,31]);
  assert.deepEqual(f.usedSlot,[58,60,59,62]);
  assert.match(render(x),/stayed at pixel \(10, 43\). The light at pixel \(10, 38\) became active. A room appeared.+\(35, 3\).+floor.+No free slot remained/);
  const restore=([l,t,r,b])=>{
    for(const frame of [x.publicAfter.frame,...x.publicAfter.frames])
      for(let y=t;y<=b;y++)for(let i=l;i<=r;i++)frame[y][i]=x.publicBefore.frame[y][i];
  };
  restore(f.usedSlot);
  assert.doesNotMatch(render(x),/slot/);
  restore(f.room.box);
  assert.equal(read(x),undefined);
});

test('a duplicate, a missing or transitory witness and a scene change invalidate the measurement',()=>{
  const x=row(160);
  for(const frame of [x.publicAfter.frame,...x.publicAfter.frames])
    for(let y=27;y<32;y++)for(let i=19;i<24;i++)frame[y][i]=x.publicBefore.frame[y][i];
  assert.equal(read(x),undefined);
  const y=row(162);
  y.publicAfter.frames=[];
  assert.equal(read(y),undefined);
  const z=row(168);
  z.publicAfter.frames.unshift(z.publicBefore.frame);
  assert.equal(read(z),undefined);
  const changed=row(160);
  changed.publicAfter.level++;
  assert.equal(read(changed),undefined);
});

test('the witnesses survive a change of palette and a horizontal translation',()=>{
  for(const n of [160,162,168]){
    const x=row(n), original=read(x).facts;
    const transform=frame=>frame.map(line=>[99,...line.map(c=>c+17)]);
    for(const b of [x.publicBefore,x.publicAfter]){
      b.frame=transform(b.frame);
      b.frames=b.frames.map(transform);
    }
    x.choice.facts.origin[0]++;
    const f=read(x).facts;
    assert.equal(f.at[0],original.at[0]+1);
    assert.equal(f.stationary,original.stationary);
    if(original.room){
      assert.equal(f.room.box[0],original.room.box[0]+1);
      assert.equal(f.usedSlot[0],original.usedSlot[0]+1);
    }
  }
});
