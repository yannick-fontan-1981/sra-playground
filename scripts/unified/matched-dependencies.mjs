// Preserve the brief observed at the credit; never retain a route.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {runAdmissions} from './open-batches.mjs';
import {transfer} from './matched-relay.mjs';
import {codes,settings as previous} from './matched-components.mjs';
export {codes};

const select=(gate,conversion,terrain)=>({intervention:{mode:'state',part:'links',gate,conversion,terrain}});
export const profiles={joint:select(true,true,true),closed:select(true,false,true),
  surface:select(false,true,true),neither:select(false,false,true),
  uncovered:select(true,true,false),gatebare:select(true,false,false),
  floorbare:select(false,true,false),bare:select(false,false,false)};
export const arms=Object.keys(profiles);
export const settings={...previous,profiles,arms,clock:'restart',scope:'placement-dependencies'};
export async function execute(arm,code){
  assert(arms.includes(arm)&&codes.includes(code));
  return transfer(code,profiles[arm]);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings,undefined,codes);
}