// Deliberate deprivation, within each development episode only. No new
// authority, no alternate action or memory ever enters the K process.
import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {registry,digest} from './admissions.mjs';
import {exercise,student,intact} from './relay.mjs';
const {runAdmissions}=await import('../open-batches.mjs');
export const cases=registry.map(t=>t.code).filter(name=>
  ['CAVA','DICO','FT09','LS19','LS20','MEMO','SS10'].includes(name));
assert.equal(cases.length,7);
export const settings={fixed:cases,period:'once on first public credit',intact};
export async function experiment(arm,code,room){
  assert(arm==='cold'&&cases.includes(code));
  const r=await exercise('history',code,room,true);
  const {at,clock,received,first}=r.interruption;
  assert.equal(clock,r.cost[0]+1);
  assert.equal(at,r.cost[0]+1);
  assert.equal(received,r.steps[at-2].after);
  assert(!r.K&&first.cpu&&r.H.cpu);
  assert.deepEqual(r.receipts[at-1].before,r.receipts[0].before);
  assert.equal(r.receipts[at-1].who,'H');
  return r;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv[2],'../u-lab/U928-interruption');
  assert.equal(process.argv[3],'cold');
  const room=await student();
  await runAdmissions(import.meta.url,['cold'],(arm,code)=>experiment(arm,code,room),settings,process.argv.slice(2),cases);
  if(process.argv.length===5)console.log('development only',digest(settings));
}
