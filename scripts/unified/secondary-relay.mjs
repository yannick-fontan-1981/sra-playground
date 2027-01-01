// F11: identical authority gate to F10. Two predeclared conditions
// on the entire development roster. Never choose a policy by origin.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {steeringTrial,settings as base} from './steering-relay.mjs';
import {runAdmissions} from './open-batches.mjs';
import {policies} from './secondary-projects.mjs';
import {asset} from './secondary-verdict.mjs';

export const arms=['single','late'];
export const settings={...base,arms,prefix:'U808b',policy:policies.model};
export const execute=steeringTrial(arms,policies.model,asset);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings);
}