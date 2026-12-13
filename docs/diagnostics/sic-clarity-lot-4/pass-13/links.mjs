// Assert the signed native inputs and all the links actually followed by Chromium.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createReadStream } from 'node:fs';
const dir=process.argv[2];
const json=file=>JSON.parse(readFileSync(dir+'/'+file+'.json','utf8'));
const report=json('HANO-ordinary'), rows=json('native.jsonl.HANO');
const native=[];
for await (const line of createInterface({input:createReadStream(dir+'/native.jsonl.audit.jsonl')})) {
  if(!line.trim()) continue;
  const r=JSON.parse(line);
  if(r.kind!=='action' || (r.game??r.code)!=='HANO') continue;
  const {choice:c,reasoning}=r.summary;
  assert.equal(c.capturedAt.observationRef,r.decisionRef);
  assert.equal(reasoning.evidenceRef,r.receipt.nativeCheck.observationRef);
  assert.equal(c.capturedAt.sequence,native.length);
  assert.equal(c.facts.selection,r.sequence%2===1);
  if(!c.facts.selection){
    assert.ok(c.continuation.matched);
    assert.equal(c.continuation.observationRef,native.at(-1).returned);
    assert.equal(c.continuation.observationRef,r.decisionRef);
    assert.equal(c.continuation.action,r.sequence-1);
  }
  native.push({before:r.decisionRef,returned:reasoning.evidenceRef});
  assert.deepEqual(c.evidence,[native[2*Math.floor((r.sequence-1)/2)].before]);
}
assert.equal(native.length,60);
assert.equal(report.proofs.length,60);
assert.equal(report.links.length,120);
const norm=s=>s.slice(s.indexOf(':epoch:'));
for(const link of report.links) {
  assert.ok(link.verified);
  if(link.plan) continue;
  const before=link.label.startsWith('Board before action ');
  const ref=native[link.target-1][before?'before':'returned'];
  assert.equal(norm(link.title),norm(ref));
  assert.equal(norm(link.title),norm(native[link.listed?2*Math.floor((link.from-1)/2):link.from-1].before));
}
for(const [i,r] of rows.entries()) {
  assert.equal(r.n,i+1);
  for(const [k,f] of r.result.entries()) {
    const span=report.rows[i].fields[k];
    assert.equal(f.candidates.length,1);
    const c=f.candidates[0];
    assert.ok(c.same && c.digest && c.digest!==c.signed && f.cert);
    assert.equal(span.text,c.text);
    assert.ok(span.matchesCandidate && span.composed && !span.orange);
  }
}
console.log('HANO: 180 channel comparisons, 90 board links, 30 plan links, 60 before/return pairs.');
