import {move} from '../../factors/scene.mjs';
import {identify} from '../../factors/processes.mjs';
import {labels} from './learning.mjs';

export function finance(ledger,plan,remaining){
  const result=ledger.ask('opportunity.permitted',{
    'opportunity.costs':[plan.path.length],
    'opportunity.fallback':[0],
    'opportunity.available':remaining,
    'opportunity.reserve':Number(plan.intent!=='complete')
  },'affordability');
  return result.value?.includes(0)===true;
}

// Price a dedicated observation only if action towards the goal has no
// surviving route. Reading the next step of an existing plan is free.
export function inquiry(m,menu,avoid,remaining,ledger,budget) {
  const group=m.live[m.state.turn];
  if(group.length<2||remaining<2||!budget.probes)return;
  const cmds=menu.filter(d=>move(d)&&!avoid?.has(d));
  if(!cmds.length||budget.tests<cmds.length*m.candidates[m.state.turn].length)return;
  budget.probes--;
  const safe=[];
  for(const d of cmds){
    const f=m.forecast(m.state,d);
    budget.tests-=f.list.length;
    if(f.local.status!=='contrast'||f.indices.some(i=>f.projections[i].risk))continue;
    safe.push({d,fields:f.local.different,
      predictions:labels(f.indices.map(i=>identify(f.projections[i].state)))});
  }
  if(!safe.length)return;
  const worst=ledger.ask('inquiry.worst',{
    'inquiry.probes':safe.map(s=>s.predictions),
    'inquiry.remaining':group.map((_,i)=>i)
  },'discrimination').value;
  if(!worst||Math.min(...worst)>=group.length)return;
  const best=safe.filter((_,i)=>worst[i]===Math.min(...worst));
  const fields=[...new Set(best.flatMap(t=>t.fields))];
  const i=ledger.ask('attention.preferred',{
    'attention.reveals':best.map(t=>t.fields.map(k=>fields.indexOf(k))),
    'attention.needed':fields.map((_,i)=>i),'attention.installed':[]
  },'measurement').value;
  if(!best[i])return;
  return {intent:'contrast',path:[best[i].d],uncertain:true,tests:safe.map((t,i)=>[t.d,worst[i]])};
}
