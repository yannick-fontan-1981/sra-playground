import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { captureReading, ordinaryPresentation, readingCandidate } from '../src/sic/decision-reading.ts';

const unpack = path => JSON.parse(gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/'+path+'.json.gz')));
const { levels, palette } = unpack('viewer/dc22');
const steps = levels.flatMap(level => level.timeline);
const [close, move] = unpack('DC22-source-proof').examples.slice(194,196);
function captured(x, frames=x.publicAfter.frames) {
  return captureReading(x.choice,x.receipt,x.publicBefore.frame,x.publicAfter.frame,frames);
}
function input(x,field) {
  const step = steps[x.sequence-1], choice = step.choice, returnedRef = step.reasoning.evidenceRef;
  const knownEvidence = new Set([...choice.evidence,choice.capturedAt.observationRef]);
  if (field==='result') knownEvidence.add(returnedRef);
  return {field,choice,gameCode:'DC22',palette,knownEvidence,returnedRef:field==='result'?returnedRef:undefined,
    legacy:field==='reason'?step.rationale:field==='expectation'?step.expected:step.result,
    clause:field==='reason'?step.reasoning.why:field==='expectation'?step.reasoning.expected:step.reasoning.finding};
}
test('All six fields have their own certificate. A result cannot authorise a decision',()=>{
  for (const x of [close,move]) {
    const full = captured(x);
    const earlier = captureReading(x.choice,x.receipt,x.publicBefore.frame);
    assert.equal(earlier.fields.result,undefined);
    for(const field of ['reason','expectation','result']){
      const args = input(x,field);
      const value = ordinaryPresentation(args,full);
      assert.equal(value.status,'composed_qualified');
      assert.match(value.variant,/^reading-[a-f0-9]{64}$/);
      if(field!=='result') assert.deepEqual(ordinaryPresentation(args,earlier),value);
      else assert.equal(ordinaryPresentation(args,earlier).status,'prewritten');
      for (const mutation of [
        a=>a.knownEvidence.clear(),
        a=>a.choice.capturedAt.sequence++,
        a=>a.choice.evidence.push(x.receipt.nativeCheck.observationRef),
        a=>a.legacy+='.',
        a=>a.gameCode='other',
        a=>a.choice.facts.operation='other',
      ]){
        const changed=structuredClone(args);
        mutation(changed);
        assert.equal(ordinaryPresentation(changed,full).status,'prewritten');
      }
      const substituted=structuredClone(full);
      substituted.fields[field]={kind:'text',value:value.text};
      assert.equal(ordinaryPresentation(args,substituted).status,'prewritten');
      assert.equal(ordinaryPresentation(args,captured(x===close?move:close)).status,'prewritten');
    }
  }
});
test('Incomplete or contradictory pixels fail closed independently of the decision',()=>{
  for(const x of [close,move]){
    const args = input(x,'result');
    assert.equal(readingCandidate(args,captured(x,[])),undefined);
    const y=structuredClone(x);
    y.publicAfter.frame[0][0]++;
    assert.equal(readingCandidate(args,captured(y)),undefined);
    assert.deepEqual(captured(y).fields.reason,captured(x).fields.reason);
    const z=structuredClone(x);
    z.publicBefore.frame[0][0]++;
    assert.equal(captured(z),undefined);
    const copy = structuredClone(args);
    copy.knownEvidence.delete(copy.returnedRef);
    assert.equal(ordinaryPresentation(copy,captured(x)).status,'prewritten');
  }
});

test('Each reviewed terrain check uses only the pending layout and its cursor, gains and losses',()=>{
  const pairs=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-1/ordinary-pairs.json'));
  const evidence=unpack('DC22-source-proof').examples;
  const selected=pairs.filter(row=>row.criterion==='remote.prepare_measured_support');
  assert.equal(selected.length,36);
  for (const row of selected) {
    const x=evidence[row.action-1];
    const args=input(x,row.field);
    const earlier=captureReading(x.choice,x.receipt,x.publicBefore.frame);
    const actual=ordinaryPresentation(args,earlier);
    assert.equal(actual.text,row.text);
    assert.equal(actual.variant,'reading-'+row.digest);
    assert.deepEqual(ordinaryPresentation(args,captured(x)),actual);
    assert.equal(ordinaryPresentation({...args,knownEvidence:new Set()},earlier).status,'prewritten');
    if(row.field==='expectation'){
      const coords=Array.from(row.review.matchAll(/pixel \((\d+), (\d+)\)/g),m=>[m[1],m[2]]);
      const projected=Array.from(row.text.matchAll(/row (\d+), column (\d+)/g),m=>[m[2],m[1]]);
      assert.deepEqual(projected,coords);
      assert.equal(row.text.includes('support stays unchanged'),row.review.includes('without a change in support'));
    }
  }
});
