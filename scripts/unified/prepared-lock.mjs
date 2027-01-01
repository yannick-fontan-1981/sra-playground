// Examiner control. The old and new planners share the geometric switch.
// Hold it off in the predecessor too before attributing any loss.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {openCode} from './discovery-roster.mjs';
import {policies} from './prepared-study.mjs';
import {asset} from './prepared-results.mjs';
import {execute} from './deficit-study.mjs';
import {replay} from './replay.mjs';

const file='docs/unified/evidence/U833b-locked.json.gz';
const fixed=read(asset);
const loss=fixed.report.compare.fixed.loss;
assert.equal(loss.length,1);
const [[code]]=loss;
openCode(code);
const take=arm=>fixed.items.find(t=>t.arm===arm&&t.origin.code===code).result;
const a=take('fixed'),b=take('prior');
const branch={...policies.prior,surface:{...policies.prior.surface,fixedOptics:true}};
assert.deepEqual({...branch.surface,prepareInput:true},policies.fixed.surface);
if(process.argv[2]==='--write'){
  assert(!existsSync(file));
  const row=await execute('locked',code,{locked:branch});
  assert.equal(a.linkage,row.linkage);
  assert.equal(a.hash,row.hash);
  save(file,{source:fixed.report.source,branch,row,seal:digest(row)});
}
const {branch:v,row,seal}=read(file);
assert.deepEqual(v,branch);
assert.equal(seal,digest(row));assert.equal(a.linkage,row.linkage);
assert.equal(a.opening,row.opening);assert.equal(a.seed,row.seed);
assert.equal(a.hash,row.hash);assert.equal(a.won,row.won);
assert.deepEqual(a.steps,row.steps);assert.equal(a.events.length,row.events.length);
const first=b.steps.findIndex((t,i)=>digest(t)!==digest(a.steps[i]));
const changed=row.events.findIndex((e,i)=>digest(e)!==digest(a.events[i]));
const publicReplay=await replay(row);
assert.equal(publicReplay.count,row.steps.length);
console.log(code,'unrestricted',b.won,'fixed',a.won,'old fixed',row.won,
  'gestures',row.steps.length,'first command',first+1,'first event with extra cost',changed+1,
  'hash',row.hash);