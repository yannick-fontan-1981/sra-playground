import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { quotaReturn } from './quota-return.ts';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';

const hash = data => createHash('sha256').update(data).digest('hex');
const rasterHash = frame => hash(JSON.stringify(frame));
const raw = readFileSync(new URL('../../sic-clarity-lot-1/native-7deb0a6a/THER-source-proof.json.gz',import.meta.url));
assert.equal(hash(raw),'c4b8b05a5a138be4b468de83b94e7b1990918f823b263b96f0b05a39b2dfa3c6');
const proof = JSON.parse(gunzipSync(raw));
assert.equal(proof.sourceSha,'7deb0a6a133a1f3c46a687d790820b761a2ea9c2');
const edits = proof.examples.filter(x => x.choice.criterion.startsWith('quotas.'));
const example = sequence => structuredClone(proof.examples[sequence-1]);
const read = x => quotaReturn(x.choice.facts,[x.command.data.x,x.command.data.y],x.publicBefore,x.publicAfter);
const text = result => resolutionSentence(result.clause);

test('all retained edits bind both boards and count every occupied cell along both axes', () => {
  assert.equal(edits.length,22);
  const complete = [];
  for (const x of edits) {
    assert.equal(x.choice.capturedAt.sequence,x.sequence-1);
    assert.equal(x.receipt.sequence,x.sequence);
    for (const [ref,board] of [[x.choice.capturedAt.observationRef,x.publicBefore],
      [x.receipt.nativeCheck.observationRef,x.publicAfter]]) {
      assert.equal(ref.split(':').at(-1),rasterHash(board.frame).slice(0,16));
    }
    const result = read(x);
    assert.ok(result,x.sequence);
    assert.ok(isReasoningClause(result.clause));
    assert.doesNotMatch(text(result),/1 filled cells|undefined/);
    const f = result.facts;
    assert.equal(f.lengthsMatched,true);
    assert.equal(f.countsMatched,true);
    assert.equal(f.from,0);
    const occupied = f.lengths.reduce((a,b)=>a+b,0);
    assert.equal(f.rows.reduce((a,c)=>a+c.after,0),occupied);
    assert.equal(f.columns.reduce((a,c)=>a+c.after,0),occupied);
    assert.equal(f.complete,f.officialProgress);
    if (f.complete) {
      complete.push(x.sequence);
      assert.equal(f.frameIndex,0);
    } else {
      assert.equal(f.frameIndex,null);
      assert.doesNotMatch(text(result),/level completion/);
    }
  }
  assert.deepEqual(complete,[28,32,36,41,47]);
});

test('the last edit measures four occupied cells and a fifth empty one, plus the ten groups of marks', () => {
  const x=example(47),result=read(x),f=result.facts;
  assert.equal(rasterHash(x.publicAfter.frames[f.frameIndex]),
    'd0799fdd12675fc4cdb8f671b2c1c560b1f35b6b07c35a0428084c621c19ed4f');
  assert.deepEqual(f.observedCells,[[3,1],[3,2],[3,3],[4,3]]);
  assert.deepEqual(f.samplingPoints,[[43,26],[43,34],[43,42],[51,42],[51,34]]);
  assert.deepEqual(f.samplingPoints.map(([x0,y0])=>x.publicAfter.frames[0][y0][x0]),[12,12,12,12,4]);
  assert.deepEqual(f.previous,[0,2,1,3,1,3,0]);
  assert.deepEqual(f.lengths,[0,2,1,3,1,3,4]);
  assert.deepEqual(f.rows.map(m=>m.before),[3,3,1,2,1]);
  assert.deepEqual(f.columns.map(m=>m.before),[2,2,3,1,2]);
  assert.deepEqual(f.rows.map(m=>m.after),[3,4,2,4,1]);
  assert.deepEqual(f.columns.map(m=>m.after),[2,2,3,4,3]);
  assert.ok([...f.rows,...f.columns].every(m=>m.after===m.required));
  assert.deepEqual(f.rows.filter(m=>m.inkBefore!==m.inkAfter).map(m=>m.index),[1,2,3]);
  assert.deepEqual(f.columns.filter(m=>m.inkBefore!==m.inkAfter).map(m=>m.index),[3,4]);
  assert.match(text(result),/Frame 1 confirmed the predicted lengths of all 7 tubes/);
  assert.match(text(result),/All 5 rows and all 5 columns matched their initial marks/);
});

test('altering the forecast or the desired solution cannot rewrite the measured return', () => {
  const x=example(47),q=x.choice.facts;
  q.desired.fill(0);
  assert.deepEqual(read(x).facts,read(example(47)).facts);
  q.expected[q.chain]=3;
  q.rowAfter=0;
  q.columnAfter=0;
  q.completesCounts=false;
  const result=read(x);
  assert.equal(result.facts.to,4);
  assert.equal(result.facts.complete,true);
  assert.equal(result.facts.lengthsMatched,false);
  assert.equal(result.facts.countsMatched,false);
  assert.match(text(result),/filled 4 cells.+predicted 3 filled cells/);
});

test('an observed short prefix contradicts the prediction even when the score advanced', () => {
  const x=example(47);
  for(const frame of x.publicAfter.frames) frame[42][51]=4;
  const result=read(x);
  assert.equal(result.facts.to,3);
  assert.equal(result.facts.complete,false);
  assert.equal(result.facts.lengthsMatched,false);
  assert.equal(result.facts.countsMatched,false);
  assert.match(text(result),/filled 3 cells.+predicted 4 filled cells/);
  assert.doesNotMatch(text(result),/confirmed|matched/);
});

test('refuse gaps, mixed fill shades, damaged marks, displaced clicks and inconsistent frames', () => {
  for (const mutate of [
    x=>{ for(const f of x.publicAfter.frames) f[34][43]=4; },
    x=>{ for(const f of x.publicAfter.frames) f[34][43]=7; },
    x=>{ for(const f of x.publicAfter.frames) f[25][6]=7; },
    x=>{ x.command.data.x++; },
    x=>{ x.choice.facts.rowMarks[1]--; },
    x=>{ x.publicAfter.frames[1][42][51]=4; },
    x=>{ x.publicAfter.frames=[]; },
  ]) {
    const x=example(47);
    mutate(x);
    assert.equal(read(x),undefined);
  }
  const next=example(28);
  next.publicAfter.frames=[next.publicAfter.frame];
  assert.equal(read(next),undefined);
});

test('a majority of filled cells does not reverse the content roles, even after a palette permutation', () => {
  for (const n of [26,28,32,47]) {
    const x=example(n),original=read(x);
    const paint=frame=>frame.map(row=>row.map(ink=>(ink+3)%16));
    for (const b of [x.publicBefore,x.publicAfter]) {
      b.frame=paint(b.frame);
      b.frames=b.frames.map(paint);
    }
    const changed=read(x);
    assert.equal(text(changed),text(original));
    assert.notEqual(changed.facts.filledInk,original.facts.filledInk);
    assert.equal(changed.facts.to,original.facts.to);
  }
});
