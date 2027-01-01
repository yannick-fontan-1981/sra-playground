// Fixed authority conditions. The examiner sees the independent
// model trajectory only after the selected native relay completes.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {steeringTrial,settings as base} from './steering-relay.mjs';
import {runAdmissions} from './open-batches.mjs';
import {policies} from './term-study.mjs';
import {asset} from './term-verdict.mjs';

export const arms=['single','guarded','immediate','either','late'];
export const settings={...base,arms,entry:'term-inquiry',prefix:'U814b',policy:policies.model};
export const execute=steeringTrial(arms,policies.model,asset,settings.entry);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings);
}