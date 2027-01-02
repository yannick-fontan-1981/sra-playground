// Each profile is formed without any objective, precedence or service
// from its training history. No receipt of a joint action exists yet.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {leased} from './situation-room.mjs';
import {seal,digest} from './anticipation-log.mjs';
import {tasks} from './port-tasks.mjs';
import {limit,isolated,learning,profiles,frozen} from './port-learning.mjs';

export const variants={
  cold:[null,{}],A:['A',{}],B:['B',{}],AB:['AB',{}],BA:['BA',{}],
  preserve:['AB',{keep:true}],invert:['AB',{reverse:true}],mirror:['AB',{mirror:true}]
};
export async function identify(hash,write=false){
  const {learned,seed,room}=frozen(learning,hash);
  const suite=tasks(seed),offers=suite.map(v=>({tools:v.tools}));
  const bundle=await isolated();
  assert.equal(room.seal,bundle.manifest.seal);
  const quoted={},costs={};
  for(const [name,[key,mode]] of Object.entries(variants)){
    const memory=key?learned[key].memory:null;
    const batch=await leased(bundle,{limit,memory},async child=>{
      const values=[];
      for(let j=0;j<offers.length;j+=8){
        const {result}=await child.send({offers:offers.slice(j,j+8),mode});
        values.push(...result);
      }
      return values;
    });
    assert.equal(batch.result.length,offers.length);assert.equal(batch.performance.state.queries,offers.length);
    for(const row of batch.result){
      assert(row.charge.cuts===0&&row.charge.branches===0);
      assert(row.catalog.length<=4);
    }
    quoted[name]=batch.result;
    costs[name]=batch.performance;
  }
  return seal(profiles,{hash,seed,offers:digest(offers),manifest:bundle.manifest,quoted},costs,write);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=await identify(process.argv[2],process.argv[3]==='--write');
  console.log(r.hash,r.record.quoted.AB.length,JSON.stringify(r.record.quoted.AB[0].charge.spent));
}
