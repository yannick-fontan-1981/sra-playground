// Preserve the brief observed at the credit; never retain a route.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {runAdmissions} from './open-batches.mjs';
import {transfer} from './matched-relay.mjs';
import {codes,settings as previous} from './matched-components.mjs';
export {codes};

const select=part=>({intervention:{mode:'state',part}});
export const profiles={all:select('all'),none:select('none'),carry:select('continuity'),
  rest:select('rest'),destination:select('entry'),placement:select('placement'),
  motion:select('entryMotion'),floorless:select('withoutFloor'),unrestricted:select('withoutRestriction')};
export const arms=Object.keys(profiles);
export const settings={...previous,profiles,arms,clock:'restart',scope:'role-continuity'};
export async function execute(arm,code){
  assert(arms.includes(arm)&&codes.includes(code));
  return transfer(code,profiles[arm]);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings,undefined,codes);
}