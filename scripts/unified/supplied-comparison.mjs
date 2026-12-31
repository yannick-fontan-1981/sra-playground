// Paired native control for plans supplied whole (O). The autonomous
// re-run is linked without any such supplier or interpreter of schedules.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {runAdmissions} from './open-batches.mjs';
import {digest,read} from './harness.mjs';
import {openCode} from './discovery-roster.mjs';
import {detached} from './detached-model.mjs';
import {executeCycle,execute} from './reconstruct.mjs';

export const arms=Object.freeze({
  model:null,provided:{},raw:{paired:false,connect:false},shared:{connect:false},
  linked:{paired:false},first:{policy:'first'},right:{policy:'unlinked'},
  single:{paired:false,single:true},direct:{direct:true},permuted:{permute:true}
});
export function sources(){
  const base='src/gsa/knowledge/';
  const files=[
    ...['decision-cycle','recognize','agenda','supplied','legacy-schedules','inspect-schedules',
      'paths','comparison','returns'].map(t=>'common/'+t),
    ...['address-intent','address-conditions','coherent-field','correspondence-facts','reading-order',
      'complementary-roles'].map(t=>'atlas/'+t)
  ];
  return Object.fromEntries(files.map(t=>[t,digest(readFileSync(base+t+'.mjs','utf8').replaceAll('\r\n','\n'))]));
}
const linkage=digest(sources());
let earlier;
export async function run(arm,code){
  openCode(code);
  assert(Object.hasOwn(arms,arm));
  if(arm==='model'){
    const r=await execute(arm,code);
    // Compare only after the sealed decision and physical verification.
    earlier??=read('docs/unified/evidence/U729b-reconstructed.json.gz').items.filter(t=>t.arm==='model');
    const old=earlier.find(t=>t.origin.code===code).result;
    assert.equal(old.hash,r.hash);assert.equal(old.seal,r.seal);
    return r;
  }
  const {createSupplied}=await import('../../src/gsa/knowledge/common/supplied.mjs');
  const r=await executeCycle(code,arms[arm],createSupplied,createSupplied,linkage);
  for(const e of r.events)verifySupply(e.proof);
  return r;
}
export function verifySupply(p){
  const programs=p.attempts.map(t=>digest(t.steps));
  assert.equal(p.eligible,programs.length);
  assert.equal(programs.length,new Set(programs).size);
  if(p.project){
    assert(programs.includes(digest(p.project.steps)));
    if(p.project.alternative)assert(programs.includes(digest(p.project.alternative)));
  }
  if(p.command)assert.deepEqual(p.project.steps[0],p.command);
  for(const t of p.candidates)assert(p.attempts.some(a=>a.steps.length===t.length&&
    digest(a.steps[0])===digest(t.first)));
}
export async function parameters(){
  const {receipt}=await detached();
  for(const t of ['legacy-schedules','inspect-schedules','supplied'])
    assert(!receipt['gsa/knowledge/common/'+t+'.mjs']);
  return {arms,linkage,isolated:digest(receipt)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,Object.keys(arms),run,await parameters());
