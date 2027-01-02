// Only the seven already exposed U928 diagnostics. The executing
// child sees neither the cohort nor the identifier of its episode.
import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {registry,digest} from './admissions.mjs';
import {diagnosticRelay} from './private-host.mjs';
export const cases=registry.map(t=>t.code).filter(code=>['CAVA','DICO','FT09','LS19','LS20','MEMO','SS10'].includes(code));
assert.equal(cases.length,7);
export const settings={cases,selection:'first-credit',role:'observer',limit:8000};
export const root='../u-lab/U936-boundary';
export async function trial({exercise},code,room){
  assert(cases.includes(code));
  const x=await exercise('history',code,room);
  assert(!x.K&&x.H.inspection);
  assert.equal(x.H.inspection.measures,x.cost[0]+3);
  return x;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv[2],root);assert.equal(process.argv[3],'passive');
  const relay=await diagnosticRelay('boundary-reader');
  const room=await relay.student();
  const {runAdmissions}=await import('../open-batches.mjs');
  await runAdmissions(import.meta.url,['passive'],(arm,code)=>trial(relay,code,room),settings,process.argv.slice(2),cases);
  if(process.argv.length===5)console.log('development only',digest(settings));
}
