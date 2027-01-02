// Read the sealed public predictions. No calls to a service or to
// any outcome generator. The child only receives the order(s) it may try.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {first,arms} from './contract-forecast.mjs';
import {room,projections} from './projection-initial.mjs';

export const second=directory+'U925c-decisions.json.gz';
export function ordersFor(packet,key,row){
  if(key==='given')return [row.given];
  if(key==='reverse')return [[...row.given].reverse()];
  return packet.alternatives[key]??[];
}
export async function check(inputs,bundle){
  const {rows,answers}=inputs,results={},measurements={};
  for(const [name,[arm,key,slots=1,flags={}]] of Object.entries(arms)){
    const batch=rows.map((r,i)=>{
      const {prefix,forecast}=answers[arm][i];
      assert.equal(digest(r.frame),prefix);
      return {frame:r.frame,invoice:forecast.charge,orders:ordersFor(forecast,key,r)};
    });
    const res=await projections(bundle,batch,{slots,...flags},16);
    const {answers:list}=res.record;
    for(const [i,t] of list.entries()){
      const {decision}=t;
      assert.equal(digest(batch[i]),t.packet);
      assert(decision.log.length<=slots);
      if(decision.value)assert(decision.value.tree.reserve<=decision.charge.left.edges);
    }
    results[name]=list;
    measurements[name]=res.performance;
  }
  return {results,measurements};
}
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
