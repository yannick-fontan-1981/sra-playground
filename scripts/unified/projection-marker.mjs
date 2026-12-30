import assert from 'node:assert/strict';
import {main} from './projection-storage.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ArgumentMemory} from '../../src/gsa/factors/argument-memory.mjs';
import {PairedPurpose} from '../../src/gsa/factors/paired-purpose.mjs';
import {binding} from '../../src/gsa/factors/operation-binding.mjs';

const arms=['contact','marker','imagined','past'];
const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function forecast(events,earlier,limits){
  const reading=binding({contact:true});
  const learners=arms.map((_,i)=>new PairedPurpose({...limits,reading,
    binding:binding({contact:true,project:true,mark:!!(i&1),imagine:!!(i&2)})}));
  const memory=new ArgumentMemory(limits.recent);
  const tasks=new Map(earlier.requests.map(t=>[t.i,t])),records=[];
  for(const [i,t]of events.entries()){
    const s=scan(t.view);
    if(tasks.has(i)){
      const prior=tasks.get(i),menu=memory.offer(s,t.menu,[],{limit:limits.menu});
      const proposed={};
      for(const [j,m]of learners.entries()){
        const table=m.prepare(s,menu);
        for(const purpose of [false,true]){
          const r=m.rank(table,{following:true,purpose});
          const first=r.choices[r.best],next=first?.predicted[0];
          if(next)proposed[arms[j]+(purpose?'Goal':'')]=[first.c,next];
        }
      }
      for(const k of ['contact','past'])for(const tail of ['','Goal'])
        assert.deepEqual(proposed[k+tail],prior.proposed[k+tail]);
      records.push({i,projected:prior.projected,proposed});
    }
    if(records.length===tasks.size)break;
    for(const m of learners)m.observe(s,cmd(t),t.changed,t.credit);
    memory.observe(s,cmd(t),t.changed,t.credit);
  }
  return records;
}
function check(summary,parent){
  for(const k of ['contact','past'])for(const name of ['all','absent','visible','later'])
    for(const mode of ['past','goal'])assert.deepEqual(summary[name][mode].methods[k],parent[name][mode].methods[k]);
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await main(input,events,out,Number(i),Number(n),{arms,request:forecast,tag:'U474',previous:'U471b-factorial',check});
}
