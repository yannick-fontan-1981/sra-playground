// Controlled decomposition, restricted to complete matches already
// observed in development. Never inform the specialist of its source.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {runAdmissions} from './open-batches.mjs';
import {transfer,settings as original} from './matched-relay.mjs';

export const codes=['SS02'];
const only=(...keys)=>({intervention:{mode:'only',keys}});
const omit=(...keys)=>({intervention:{mode:'omit',keys}});
export const profiles={
  keep:{intervention:'retain'},erase:{intervention:'fresh'},
  inference:only('inferences'),rest:omit('inferences'),
  evidence:only('evidence'),other:omit('evidence'),
  union:only('inferences','evidence'),neither:omit('inferences','evidence'),
  original:{intervention:'retain',complete:true},
  counters:{intervention:'fresh',complete:true}
};
export const arms=Object.keys(profiles);
export const settings={...original,profiles,codes,arms,clock:'two-paired-controls',scope:'complete-matches'};
export async function execute(arm,code){
  assert(arms.includes(arm)&&codes.includes(code));
  return transfer(code,profiles[arm]);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings,undefined,codes);
}