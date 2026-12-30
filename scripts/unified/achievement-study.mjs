// Predict an intervention before looking at the demonstrated action.
// The member and its cohort are public hypotheses from this level.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {save,digest} from './harness.mjs';
import {declared} from './rehearsal-study.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {LocalAchievements,localOffers} from '../../src/gsa/factors/local-achievements.mjs';

export const arms={confirmed:{},early:{minimum:1},fixed:{flexible:false},global:{remote:false},
  provisional:{immediate:true},preview:{minimum:1,immediate:true}};
export function recordDemand(item){
  const {recipient,rule,target,remaining,established,previous}=item;
  return {recipient:recipient.signature,target,remaining,established,previous,
    predicate:rule.axis,value:rule.value,interpretation:rule.cause,remote:rule.remote};
}
export const queryKey=q=>[q.code,q.index,opKey(q.command)].join(':');
export function study(root){
  const runs=[],requests=[],amounts={};
  for(const {code,hash,won,data}of declared(root)){
    const memory=new LocalAchievements();
    let level=1,seen=new Set(),s=scan(data.examples[0].view);
    for(const [index,t]of data.examples.entries()){
      if(Number.isInteger(t.action)){
        for(const [method,options]of Object.entries(arms)){
          const candidates=localOffers(s,t.menu,memory,options);
          if(!candidates.size)continue;
          for(const filter of candidates.size===1?['single','any']:['any']){
            const name=method+'/'+filter,r=amounts[name]??={frames:0,offered:0,cold:0,levels:0};
            r.frames++;r.offered+=candidates.size;
            if(seen.has(name))continue;
            seen.add(name);r.levels++;if(level===1)r.cold++;
            const picked=candidates.values().next().value;
            requests.push({code,index,level,name,command:picked.command,alternatives:candidates.size,
              demands:picked.demands.map(recordDemand)});
          }
        }
      }
      const later=data.examples[index+1],n=later&&scan(later.view);
      if(!Number.isInteger(t.action)||t.credit){
        memory.clear();
        if(t.credit){level++;seen=new Set()}
      }else memory.update(s,{d:t.action,...t.point&&{p:[t.point.x,t.point.y]}},n);
      s=n;
    }
    assert.equal(level-1,won);
    runs.push({code,hash,counts:memory.stats,source:data.digest});
  }
  return {scope:'local inducible effects in the 60 admissions. Credits only reset all memory.',
    runs,amounts,requests,signature:digest(requests)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,path]=process.argv.slice(2),result=study(root);
  save(path,result);
  console.log(result.amounts,result.requests.length,new Set(result.requests.map(queryKey)).size);
}
