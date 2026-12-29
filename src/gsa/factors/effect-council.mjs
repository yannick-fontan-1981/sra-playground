// A semantic neighbour can resolve a tie without removing other
// witnesses before an experiment. One measured difference corrects
// only the binding it concerns. Keep alternative advisers observable.
import {deliberate,consultation} from './effect-families.mjs';
export function resolve(votes){
  let pending;
  for(const [source,choices]of votes){
    if(!choices?.length)continue;
    if(!pending)pending=choices;
    const agree=choices.filter(x=>pending.includes(x));
    if(agree.length===1)return {source,choices:agree};
    if(agree.length)pending=agree;
  }
  return {source:'tie',choices:pending??[]};
}
function immediate(targets,record,achieves){
  const answers=new Map(record.map(x=>[x.input,x.observed]));
  return targets.map((options,i)=>options.flatMap((k,j)=>{
    const v=answers.get(k);
    return v==null||achieves(v,i,k)?[j]:[];
  }));
}
export function council(all,neighbors,options,ask,{order=['child','close','base'],...params}={}){
  const result=deliberate(all,options,ask,params);
  const {record}=result;
  const read=(rows,record)=>consultation(rows,{...options,probes:[],record}).base.calls;
  const votes={child:result.choices};
  if(order.includes('close'))votes.close=read(neighbors,record);
  if(order.includes('base'))votes.base=consultation(all,options).base.calls;
  if(order.includes('direct'))votes.direct=immediate(options.targets,record,options.achieves);
  const resolved=options.targets.map((_,i)=>resolve(order.map(name=>[name,votes[name][i]])));
  return {...result,choices:resolved.map(t=>t.choices),authority:resolved.map(t=>t.source)};
}
