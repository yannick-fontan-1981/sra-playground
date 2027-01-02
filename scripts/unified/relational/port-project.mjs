// T1. A single invitation per task, paid against the post-T0 balance.
// No receipt or law is sent to the projection room.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {room,projections} from './projection-initial.mjs';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {t0,arms,variants,context,order} from './port-forecast.mjs';
import {ids} from './port-evidence.mjs';
export const t1=directory+'U945e-instrument-projection.json.gz';
export const prior='bdc6696bfd2133fc317f05da072b6055b5cb0305658e112124f438f18ef4a913';
export function freeze(){
  const before=versioned(t0),c=context();
  assert.equal(before.hash,prior);assert.equal(before.record.prior,ids.profiles);
  assert.deepEqual(before.record.arms,arms);assert.deepEqual(before.record.variants,variants);
  assert.deepEqual(before.record.manifest,c.manifest);assert.equal(before.record.seed,c.seed);
  const batch=arm=>{
    const [name,choice]=arms[arm],rows=before.record.answers[name];
    assert.equal(rows.length,c.suite.length);
    return rows.map(({prefix,entry},i)=>{
      const {frame}=c.input(name,i);
      assert.equal(prefix,digest(frame));
      return {frame,invoice:entry.charge,orders:order(choice,entry)};
    });
  };
  return {before,batch,suite:c.suite};
}
export async function run(write=false){
  const {before,batch}=freeze(),answers={},timings={},bundle=await room(),policy={slots:1};
  const {manifest}=bundle;
  for(const arm of Object.keys(arms)){
    const packets=batch(arm);
    const result=await projections(bundle,packets,policy,16);
    assert.deepEqual(result.record.manifest,manifest);
    answers[arm]=result.record.answers;
    timings[arm]=result.performance;
    for(const [i,{decision}]of answers[arm].entries()){
      const packet=packets[i];
      if(decision.value)assert.deepEqual(decision.value.path,packet.orders[0]);
      for(const [k,n]of Object.entries(decision.charge.left))assert(n<=packet.invoice.left[k]);
    }
  }
  const saved=seal(t1,{prior,manifest,policy,answers},timings,write);
  assert(saved.sealedAt>before.sealedAt);
  return saved;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const s=await run(process.argv[2]==='--write');
  console.log(s.hash,s.sealedAt);
  for(const [k,list]of Object.entries(s.record.answers)){
    console.log(k,list.filter(t=>!!t.decision.value).length,
      list.filter(t=>t.decision.value?.path.length===2).length);
  }
}
