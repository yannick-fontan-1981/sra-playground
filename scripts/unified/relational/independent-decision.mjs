// Only the previously recorded shortlists are available.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {directory,versioned,seal} from './anticipation-log.mjs';
import {arms} from './contract-forecast.mjs';
import {check} from './contract-decision.mjs';
import {first} from './independent-forecast.mjs';
import {room} from './projection-initial.mjs';
export const second=directory+'U927c-decisions.json.gz';
export async function project(hash,write=false){
  const prior=versioned(first);
  assert.equal(prior.hash,hash);
  assert.deepEqual(prior.record.arms,arms);
  const bundle=await room();
  const {results,measurements}=await check(prior.record,bundle);
  const saved=seal(second,{previous:prior.hash,manifest:bundle.manifest,results},measurements,write);
  assert(saved.sealedAt>prior.sealedAt);
  console.log(saved.sealedAt,saved.hash,bundle.manifest.seal,Object.keys(results).length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await project(process.argv[2],process.argv[3]==='--write');
