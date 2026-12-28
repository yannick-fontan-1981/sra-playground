import assert from 'node:assert/strict';
import {compareSchedules,relaxedOrders} from '../../src/gsa/factors/schedules.mjs';

// Enumerate all command words independently, without merging states or
// using the search queue. Reuse may be latched or transient. Some tasks
// require a change of setting, others share the same setting.
export function auditSchedules(){
  let samples=0,feasible=0,ties=0,different=0,revoked=0,limited=0;
  for(const count of [2,3])for(let seed=1;seed<=18;seed++)for(const mode of [0,1,2,3]){
    const targets=Array.from({length:count},(_,i)=>i);
    const length=count+1,menu=['move','set','prior'];
    const entry={at:0,setting:seed%2,time:0};
    const step=(s,k)=>{
      if(k==='prior'&&mode===2)return;
      const shift=k==='move'?1:k==='prior'?-1:0;
      const at=(s.at+length+shift)%length;
      const setting=shift?s.setting:1-s.setting;
      const time=(s.time+1)%3;
      const state={at,setting,time};
      const eligible=targets.filter(x=>setting===((seed>>x)&1)&&at===x+1&&
        (mode!==3||time!==(x+seed)%3));
      const revoke=mode===1&&!shift?targets.filter(t=>(seed+t)%3===0&&!eligible.includes(t)):[];
      return {state,settle:eligible,revoke};
    };
    const best=new Map();
    function visit(s,done,first,n){
      if(done.size===count){
        best.set(first,Math.min(best.get(first)??Infinity,n));return;
      }
      if(n>=7)return;
      for(const k of menu){
        const t=step(s,k);if(!t)continue;
        const next=new Set([...done,...t.settle]);
        for(const x of t.revoke)next.delete(x);
        visit(t.state,next,first??t.settle[0],n+1);
      }
    }
    visit(entry,new Set(),undefined,0);
    const options={identify:s=>[s.at,s.setting,s.time].join(),remaining:7};
    const q=compareSchedules(entry,targets,menu,step,options);
    const relaxation=relaxedOrders(entry,targets,menu,step,options.identify);
    assert(!relaxation.cut);
    const guided=compareSchedules(entry,targets,menu,step,{...options,relaxation});
    assert.deepEqual(guided.results.map(t=>t.cost),q.results.map(t=>t.cost));
    assert.deepEqual(guided.preferred,q.preferred);
    for(const row of q.results){
      assert.equal(row.cost,best.get(row.first));
      if(row.events?.some(t=>t.reopened!=null))revoked++;
    }
    assert.equal(q.proved,best.size>0);
    if(q.proved){
      feasible++;
      assert.equal(q.minimum,Math.min(...best.values()));
      if(q.preferred.length>1)ties++;
      if(new Set(best.values()).size>1)different++;
    }
    const cut=compareSchedules(entry,targets,menu,step,{...options,limit:1});
    assert(!cut.proved);
    limited++;
    samples++;
  }
  return {samples,feasible,ties,different,revoked,limited};
}
