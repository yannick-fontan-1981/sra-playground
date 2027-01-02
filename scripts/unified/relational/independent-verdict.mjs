// Receipts only after both upstream seals are on record.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {directory,versioned,seal} from './anticipation-log.mjs';
import {first} from './independent-forecast.mjs';
import {second} from './independent-decision.mjs';
import {assess} from './contract-verdict.mjs';
import {room} from './receipt-initial.mjs';

export const third=directory+'U927d-contrasts.json.gz';
export async function receive(hash,write=false){
  const t0=versioned(first),t1=versioned(second);
  assert.equal(t1.hash,hash);
  assert.equal(t1.record.previous,t0.hash);
  const bundle=await room();
  const {costs,...data}=await assess(t0.record,t1.record,bundle);
  const saved=seal(third,{previous:t1.hash,manifest:bundle.manifest,...data},costs,write);
  assert(saved.sealedAt>t1.sealedAt);
  console.log(saved.sealedAt,saved.hash,bundle.manifest.seal,data.worlds.length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await receive(process.argv[2],process.argv[3]==='--write');
