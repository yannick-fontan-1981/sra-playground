// A protocol for *preparing* a transformation. No mutation of any source, policy or game.
// The adapters' recorded verdicts are compared regardless of their vocabulary.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {review} from './common.mjs';
import {proposeRule} from './transformation.mjs';
import {effects} from './prsm.mjs';
const [p,l,t,s]=await Promise.all(['prsm','life','ss10','ss11'].map(async k=>
  JSON.parse(await readFile(new URL(k+'.json',import.meta.url)))));
const v=p.result.observation.filter(r=>r.decision);
const sources={
  PRSM:v.map(r=>[r.n,r.decision.verdicts]),
  LIFE:l.rows.map(r=>[r.n,r.verdicts]),
  SS10:t.dialogue.filter(r=>r.view==='on request').map(r=>[r.at,r.verdicts]),
  SS11:s.rows.map(r=>[r.n,r.verdicts])
};
// The selection above describes the available receipts. It does not select by verdict.
// Counterexample with a lost common binding, kept outside the event frequencies.
const checks=[effects({...v[0].decision.input,identity:false}).verdicts,
  l.mutations.response.missingMarks.verdicts,t.faults.commonIdentity.verdicts];
for(const x of checks)assert.ok(Object.values(x).every(v=>v==='suspended'));
const registry=[], stream=[];
for(const [source,entries] of Object.entries(sources))for(const [number,verdicts] of entries){
  registry.push({source,number,claims:Object.keys(verdicts)});
  stream.push(Object.values(verdicts));
}
const candidate=proposeRule([...stream,...checks.map(x=>Object.values(x))]);
assert.ok(candidate && !candidate.enabled);
assert.ok(candidate.safeguards.length>=checks.length);
const examples=candidate.opportunities.map(({i,kept,blocked})=>{
  const {source,number,claims}=registry[i];
  return {source,number,keep:kept.map(j=>claims[j]),unconfirmed:blocked.map(j=>claims[j])};
});
assert.deepEqual(new Set(examples.map(x=>x.source)),new Set(['PRSM','LIFE','SS11']));
assert.equal(proposeRule(stream.filter(v=>!v.includes('contradicted'))),null);
// Metamorphic test. Rename and reorder every symbol, then withdraw shared and
// specific premises on these synthetic contracts. Never turn a missed observation
// into a refutation. A handled case stays silent without changing the verdicts.
let contracts=0;
for(const x of [true,false,null])for(const y of [true,false,null])for(const bound of [true,false,null])
for(const local of [true,false,null])for(const tested of [true,false,null]){
  function test(a,b,p,q,reverse,handled){
    const claims=[{id:a,tested:true,witness:x,needs:[p]},{id:b,tested,witness:y,needs:[p,q]}];
    const r=review({claims:reverse?claims.reverse():claims,premises:{[p]:bound,[q]:local},
      goal:b,boundary:true,handled});
    return [r.verdicts[a],r.verdicts[b],r.trigger];
  }
  const original=test('a','b','p','q',false,false);
  assert.deepEqual(test('71','32','6','9',true,false),original);
  assert.deepEqual(test('h','d','k','l',true,true),[...original.slice(0,2),null]);
  if(bound!==true)assert.deepEqual(original.slice(0,2),['suspended','suspended']);
  if(bound===true&&x===true&&local!==true)assert.deepEqual(original.slice(0,2),['confirmed','suspended']);
  contracts++;
}
const {opportunities,safeguards,...rule}=candidate;
const output={rule,contracts,exampleCounts:Object.fromEntries(Object.entries(sources).map(([k,e])=>[k,e.length])),
  examples,controlsWithAllClaimsSuspended:checks.length};
const url=new URL('transversal.json',import.meta.url);
if(process.argv.includes('--write'))await writeFile(url,JSON.stringify(output,null,2)+'\n');
assert.deepEqual(JSON.parse(await readFile(url)),output);
console.log('IV-03 ·',contracts,'renamed contracts, candidate disabled, mixed returns',examples.map(x=>x.source+' '+x.number));
