import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { encounterReturn } from './encounter-return.ts';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';

const hash = data => createHash('sha256').update(data).digest('hex');
const rasterHash = frame => hash(JSON.stringify(frame));
const raw = readFileSync(new URL('../../sic-clarity-lot-1/native-7deb0a6a/TU93-source-proof.json.gz',import.meta.url));
assert.equal(hash(raw),'0639cb600fb9dfe70948b37be566908f20449fe30c5e837647256af8f1ca5205');
const proof = JSON.parse(gunzipSync(raw));
assert.equal(proof.sourceSha,'7deb0a6a133a1f3c46a687d790820b761a2ea9c2');
const row = n => structuredClone(proof.examples[n-1]);
const read = x => encounterReturn(x.choice.facts.current,x.choice.facts.guardState.current,x.publicBefore,x.publicAfter);
const words = x => resolutionSentence(read(x).clause);

test('28 captures, including incomplete guard sightings, are bound to consecutive public frames', () => {
  const missing=[], hiddenStart=[], contact=[], count={};
  for (const x of proof.examples.slice(177)) {
    assert.equal(x.choice.capturedAt.sequence,x.sequence-1);
    assert.equal(x.receipt.sequence,x.sequence);
    assert.ok(x.choice.capturedAt.observationRef.endsWith(rasterHash(x.publicBefore.frame).slice(0,16)));
    assert.ok(x.receipt.nativeCheck.observationRef.endsWith(rasterHash(x.publicAfter.frame).slice(0,16)));
    const {facts:f,clause}=read(x);
    assert.ok(isReasoningClause(clause));
    assert.ok(resolutionSentence(clause));
    assert.equal(f.lastFrameIndex,f.frameIndex+1);
    count[f.patrols.length]=(count[f.patrols.length]??0)+1;
    if(!f.guard) missing.push(x.sequence);
    if(!f.guardFrom) hiddenStart.push(x.sequence);
    if(f.contact) contact.push(x.sequence);
  }
  assert.deepEqual(count,{2:13,3:15});
  assert.deepEqual(missing,[190,196]);
  assert.deepEqual(hiddenStart,[191,197]);
  assert.deepEqual(contact,[193]);
});

test('the goal and all visible roles share the same frame even without any forecast', () => {
  const x=row(205), observed=read(x);
  delete x.choice.facts.guardState.expected;
  delete x.choice.facts.guardState.to;
  delete x.choice.facts.projected;
  assert.deepEqual(read(x),observed);
  const f=observed.facts;
  assert.deepEqual([f.frameIndex+1,f.lastFrameIndex+1],[12,13]);
  assert.deepEqual([f.at,f.patrols,f.guard],[[40,33],[[16,21],[16,45]],[46,27]]);
  assert.equal(rasterHash(x.publicAfter.frames[f.frameIndex]),'0d1f0a6b6a240416ecc0d054f031d4da4fe94ca732741c018757695ee64a9ed4');
  assert.match(words(x),/Frame 12.+\(34, 41\).+\(22, 17\).+\(46, 17\).+\(28, 47\)/);
  x.publicAfter.frames=x.publicAfter.frames.slice(0,11);
  assert.equal(read(x),undefined);
});

test('a missing guard has no asserted location and a reappearance has no asserted departure', () => {
  for (const n of [190,196]) {
    assert.match(words(row(n)),/position of the following guard was unconfirmed/);
    assert.doesNotMatch(words(row(n)),/following guard at/);
    assert.match(words(row(n+1)),/initial position of the following guard was unconfirmed/);
    assert.doesNotMatch(words(row(n+1)),/moved from/);
  }
});

test('refuse a duplicate controlled piece or indistinguishable roles and accept a palette change', () => {
  const x=row(205), {current:actor,guardState:{current:g}}=x.choice.facts;
  const original=words(x);
  const paint=fr=>fr.map(r=>r.map(i=>i+16));
  for(const b of [x.publicBefore,x.publicAfter]) { b.frame=paint(b.frame); b.frames=b.frames.map(paint); }
  for(const pair of actor.histogram)pair[0]+=16;
  g.patrolBody+=16; g.pursuerBody+=16; g.fixedBodies=g.fixedBodies.map(i=>i+16);
  assert.equal(words(x),original);
  g.pursuerBody=g.patrolBody;
  assert.equal(read(x),undefined);
  const y=row(205);
  for(const fr of [y.publicAfter.frame,...y.publicAfter.frames.slice(-2)]) {
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) fr[16+i][21+j]=fr[40+i][33+j];
  }
  assert.equal(read(y),undefined);
});

test('a departure requires the preceding contact and a matching exposed floor through the joint return',()=>{
  const from=row(193), step=row(194);
  assert.equal(from.receipt.nativeCheck.observationRef,step.choice.capturedAt.observationRef);
  const prior={start:from.publicBefore,end:from.publicAfter};
  const readWith=(x,p)=>encounterReturn(x.choice.facts.current,x.choice.facts.guardState.current,x.publicBefore,x.publicAfter,p);
  assert.equal(read(step).facts.vacated,undefined);
  assert.match(words(from),/may reveal the covered tile/);
  assert.doesNotMatch(words(from),/open floor|no patrol/i);
  assert.equal(readWith(step,{...prior,end:row(192).publicAfter}).facts.vacated,undefined);
  const observed=readWith(step,prior);
  assert.deepEqual(observed.facts.vacated,{at:[16,45],reference:[10,45],floor:0});
  assert.match(resolutionSentence(observed.clause),/open floor at pixel \(46, 17\).*No patrol was visible/);
  const mix=structuredClone(step);
  mix.publicAfter.frames.at(-2)[16][45]=4;
  assert.equal(readWith(mix,prior).facts.vacated,undefined);
  const different=structuredClone(step);
  for (const board of [different.publicAfter.frame,...different.publicAfter.frames.slice(-2)]) {
    for (let y=16;y<19;y++) for(let x=45;x<48;x++) board[y][x]=6;
  }
  assert.equal(readWith(different,prior).facts.vacated,undefined);
});
