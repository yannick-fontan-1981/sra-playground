import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { quotaChoice } from './quota-choice.ts';
import { hasBoundWording, isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const raw=readFileSync(new URL('../../sic-clarity-lot-1/native-7deb0a6a/THER-source-proof.json.gz',import.meta.url));
assert.equal(hash(raw),'c4b8b05a5a138be4b468de83b94e7b1990918f823b263b96f0b05a39b2dfa3c6');
const proof=JSON.parse(gunzipSync(raw));
assert.equal(proof.sourceSha,'7deb0a6a133a1f3c46a687d790820b761a2ea9c2');
const edits=proof.examples.filter(x=>x.choice.criterion.startsWith('quotas.'));
const row=n=>structuredClone(proof.examples[n-1]);
const read=x=>quotaChoice(x.choice.facts,[x.command.data.x,x.command.data.y],x.publicBefore.frame);
const text=x=>resolutionSentence(read(x).clause);
const total=values=>values.reduce((a,b)=>a+b,0);

test('all 22 decisions bind the pre-click marks and the first tube still needing a change',()=>{
  assert.equal(edits.length,22);
  const last=[],both=[],rowOnly=[],columnOnly=[];
  for(const x of edits){
    const q=x.choice.facts;
    assert.equal(x.choice.capturedAt.sequence,x.sequence-1);
    assert.equal(x.choice.capturedAt.observationRef.split(':').at(-1),hash(JSON.stringify(x.publicBefore.frame)).slice(0,16));
    const {facts:f,clause}=read(x);
    assert.ok(isReasoningClause(clause) && hasBoundWording(clause));
    assert.deepEqual(f.lengths,q.desired);
    assert.equal(f.first,q.before.findIndex((length,i)=>length!==q.desired[i]));
    assert.equal(f.missing,total(q.rowMarks)-total(q.before));
    assert.equal(f.missing,total(q.columnMarks)-total(q.before));
    assert.equal(total(f.remainingRows),f.missing-f.added.length);
    assert.equal(total(f.remainingColumns),f.missing-f.added.length);
    assert.ok(f.markSupport);
    const english=resolutionSentence(clause);
    assert.doesNotMatch(english,/undefined|1 missing cells|confirmed|completed|winning|observed edit at/);
    assert.equal(f.additionObserved,true);
    if(f.pending.length===1){ last.push(x.sequence); assert.match(english,/of \d+ tubes match their required lengths/); }
    else if(f.first) assert.match(english,/(?:earlier|first) tube/);
    else assert.doesNotMatch(english,/earlier tube/);
    if(f.rowFull && f.columnFull) both.push(x.sequence);
    else if(f.rowFull) rowOnly.push(x.sequence);
    else if(f.columnFull) columnOnly.push(x.sequence);
    else assert.doesNotMatch(english,/beyond/);
  }
  assert.deepEqual(last,[28,32,36,41,47]);
  assert.deepEqual(both,[27,28,32,40,41,47]);
  assert.deepEqual(rowOnly,[35,38,45]);
  assert.deepEqual(columnOnly,[30,33,34,39,42,44]);
});

test('a bend fills the four missing cells and one more would overshoot both totals',()=>{
  const x=row(47), f=read(x).facts;
  assert.deepEqual(f.rows,[0,1,1,2,0]);
  assert.deepEqual(f.columns,[0,0,0,3,1]);
  assert.deepEqual(f.pending,[6]);
  assert.deepEqual(f.added,[[3,1],[3,2],[3,3],[4,3]]);
  assert.deepEqual(f.next,[4,2]);
  assert.ok([...f.remainingRows,...f.remainingColumns].every(n=>n===0));
  assert.match(text(x),/A click at row 4, column 5 can fill all 4 missing cells in the empty tube at row 2, column 4/);
  assert.match(text(x),/next cell at row 3, column 5 would push its row and its column beyond their required counts/);
  assert.equal(read(row(42)).facts.first,1);
  assert.doesNotMatch(text(x),/last empty tube|an unique|observed edit/);
});

test('no prediction or outcome is required to explain the choice',()=>{
  for(const n of [26,28,32,47]){
    const x=row(n), {before,desired,chain,rowMarks,columnMarks,anchorCell,clickCell,additionObserved}=x.choice.facts;
    const prior={before,desired,chain,rowMarks,columnMarks,anchorCell,clickCell,additionObserved};
    const isolated=quotaChoice(prior,[x.command.data.x,x.command.data.y],x.publicBefore.frame);
    assert.deepEqual(isolated,read(x));
    const shifted=x.publicBefore.frame.map(r=>r.map(v=>(v+3)%16));
    assert.equal(resolutionSentence(quotaChoice(prior,[x.command.data.x,x.command.data.y],shifted).clause),text(x));
  }
});

test('a later valid tube cannot displace the first outstanding choice',()=>{
  const x=row(42), later=row(43);
  const {chain,anchorCell,clickCell}=later.choice.facts;
  Object.assign(x.choice.facts,{chain,anchorCell,clickCell});
  x.command=later.command;
  assert.equal(read(x),undefined);
});

test('missing evidence, altered lengths, a wrong cell or an altered mark prevents the claim',()=>{
  for(const mutate of [
    x=>{x.choice.facts.additionObserved=false;},
    x=>{x.choice.facts.desired[6]--;},
    x=>{x.choice.facts.before[2]=0;},
    x=>{x.choice.facts.clickCell[0]--;},
    x=>{x.choice.facts.anchorCell[0]++;},
    x=>{x.command.data.x++;},
    x=>{x.publicBefore.frame[25][6]=7;},
    x=>{x.choice.facts.columnMarks[0]++;},
  ]){
    const x=row(47);
    mutate(x);
    assert.equal(read(x),undefined);
  }
});
