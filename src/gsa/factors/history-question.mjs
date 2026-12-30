// Contrast a proposed prefix with the single confirmed route. Which
// histories would allow a later application of that same operation?
import {opKey} from './effects.mjs';
import {askContext,historyOf,historyLimits,predictContext} from './history-contrast.mjs';

export function investigatePrefix({model,target,choices,needed,left,restore,reserve=1}){
  if(!needed)return {status:'unneeded'};
  if(model?.status!=='split')return {status:'unidentified'};
  if(!Number.isSafeInteger(restore)||restore<0)return {status:'no-return'};
  const distinct=new Set(),pool=[];
  for(const c of choices){
    const id=opKey(c);
    if(distinct.has(id))continue;
    if(pool.length===historyLimits.probes)return {status:'limited'};
    distinct.add(id);pool.push(c);
  }
  if(opKey(target)!==model.target.id)return {status:'wrong-target'};
  const probes=pool.map(c=>({prior:historyOf([c]),restore}));
  const assessment=askContext(model,probes,{left,reserve,requests:probes});
  const table=pool.map((c,i)=>({action:opKey(c),expected:predictContext(model,probes[i].prior)??null}));
  if(assessment.status!=='probe')return {...assessment,table};
  const first=pool[assessment.index];
  return {...assessment,table,first,requiresSilence:true,then:target};
}

// The second command is conditional on the return, the public state
// following the first intervention, the remaining budget and the menu.
export function confirmPrefix(plan,{returned,unchanged,available,left}){
  if(plan?.status!=='probe'||!returned||!unchanged||left<1||!available.includes(plan.then.d))return;
  return plan.then;
}
