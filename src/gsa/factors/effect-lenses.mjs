// Re-express each contributor before combining it with the others.
// A phase belongs to a source. A permutation and gains belong to its
// incidences. Unknown readings cannot stand in for zero.
import {modulo,distinct,sameSequence} from './collections.mjs';
import {reviewModels} from './widen.mjs';

export function transformTable(table,lenses={}){
  return table.map((rows,i)=>{
    const lens=lenses[i];
    if(!lens)return rows;
    const {offset=0,rate=1,weight=1,axes,gains,base}=lens;
    if(!Number.isSafeInteger(offset)||!Number.isSafeInteger(rate)||!Number.isFinite(weight))
      throw Error('Invalid source transformation');
    return rows.map((_,v)=>{
      const raw=rows[modulo(offset+rate*v,rows.length)];
      return raw.map((_,k)=>{
        const x=raw[axes?.[k]??k];
        const result=weight*(gains?.[k]??1)*x+(base?.[k]??0);
        if(!Number.isFinite(result))throw Error('Invalid recipient');
        return result;
      });
    });
  });
}
export function account(table,values){
  const inputs=values.map((v,i)=>table[i][v]);
  const total=inputs[0].map((_,k)=>inputs.reduce((n,q)=>n+q[k],0));
  return {inputs,total,hidden:total.flatMap((x,i)=>!x&&inputs.some(q=>q[i])?[i]:[]),
    without:inputs.map(term=>term.map((x,i)=>total[i]-x))};
}
export function sourceAxes(table){
  return table.map((rows,key)=>{
    const n=rows.length;
    const values=distinct([-1,1,Math.floor(n/2)].map(v=>modulo(v,n))).filter(Boolean).map(offset=>({offset}));
    if(n>2)values.push({rate:-1},{rate:2});
    values.push({weight:-1},{weight:2},{weight:0});
    for(let k=0;k<rows[0].length&&k<8;k++){
      if(!rows.some(r=>r[k]))continue;
      values.push({gains:{[k]:-1}});
      if(k+1<rows[0].length)values.push({axes:{[k]:k+1,[k+1]:k}});
    }
    return {key,values};
  });
}
export function fitSources(table,history,read,{limit=128,keep=8,work=512}={}){
  if(!history.length||history.length>96||table.length>32||
    table.reduce((n,t)=>n+t[0].length*t.length,0)>8192)return;
  return reviewModels({seeds:[{}],alternatives:()=>sourceAxes(table),
    initial:model=>transformTable(table,model),history:history.map(input=>({input})),
    transition:s=>s,compare:(t,{input})=>{
      const output=read(t,input.values);
      if(!input.measures||input.measures.length!==output.length)return false;
      if(input.measures.every(v=>v==null))return;
      return input.measures.every((v,k)=>v==null||v===output[k]);
    },limit,keep,work,depth:2});
}

export function permitsInput(state,op){
  if(op.when!=null&&op.when!==state.selected)return false;
  if(op.channel!=null&&state.disabled?.includes(op.channel))return false;
  return !op.requires?.some(([i,allowed])=>!allowed.includes(state.values[i]));
}
export function updatedChannels(state,op){
  if(!state.disabled&&!op.close&&!op.restore)return;
  const closed=new Set(state.disabled);
  for(const i of op.close??[])closed.add(i);
  for(const i of op.restore??[])closed.delete(i);
  return [...closed].sort((a,b)=>a-b);
}
export function displacement(state,op,law={}){
  const fallback=op.delta??state.values.map(()=>0);
  const {scope,rate=1,vector,phase}=law;
  const step=fallback.find(x=>x!==0)??1;
  const applies=!phase||state.values[phase.index]===phase.at;
  if(!applies)return fallback;
  return state.values.map((v,i)=>{
    if(vector)return vector[i];
    const selected=state.selected;
    const same=law.members?.includes(i);
    const affected=scope==='all'||scope==='selected'&&i===selected||
      scope==='other'&&i!==selected||scope==='class'&&same;
    return (scope?affected?step:0:fallback[i])*rate;
  });
}
const signature=s=>JSON.stringify([s.selected,s.values,s.disabled]);
const name=op=>JSON.stringify([op.command.d,op.command.p]);
function choices(s,op,change){
  const rates=[-1,2,-2].map(rate=>({rate}));
  const scopes=['all',...s.selected==null?[]:['selected','other']];
  const general=[...rates,...scopes.flatMap(scope=>[1,-1,2].map(rate=>({scope,rate})))];
  const members=change.flatMap((v,i)=>v?[i]:[]);
  if(members.length)general.push({scope:'class',members});
  general.push({vector:change});
  const guards=s.values.map((at,index)=>({index,at}));
  return [{key:'response',values:general},{key:'phase',values:guards}];
}
// The command can already be supported in a different setting. Try a
// transfer across settings first. If none fits the entire history, the
// last observation is scoped to its exact source instead.
export class ConditionalEffects extends Map{
  constructor(stats){
    super();this.stats=stats;this.events=new Map();this.local=new Map();
  }
  response(op,s){
    const k=name(op),event=this.local.get(k+'/'+signature(s));
    if(event)return event;
    const law=this.get(k);
    return law?displacement(s,op,law):op.delta;
  }
  learn(model,op,before,after){
    const k=name(op),events=this.events.get(k)??[];
    const periods=model.table.map(t=>t.length);
    const delta=after.values.map((v,i)=>modulo(v-before.values[i],periods[i]));
    if(events.length>96)return;
    const project=({before:s,op:q},law)=>displacement(s,q,law).map((v,i)=>modulo(v,periods[i]));
    const entry={before,op,delta};
    events.push(entry);this.events.set(k,events);
    const predicted=(this.response(op,before)??before.values.map(()=>0)).map((v,i)=>modulo(v,periods[i]));
    if(sameSequence(predicted,delta))return;
    const review=reviewModels({seeds:[{}],alternatives:()=>choices(before,op,delta),
      history:events.map(input=>({input})),
      initial:({response,phase})=>({...response,phase}),transition:(law,event)=>law,
      compare:(law,{input})=>sameSequence(project(input,law),input.delta),
      admissible:q=>!!q.response,depth:2,limit:96,work:2048,keep:16});
    this.stats.revisions++;
    this.stats.tested+=review.stats.tested;
    const learned=review.accepted[0]?.state;
    if(learned){
      this.set(k,learned);
      for(const e of events)this.local.delete(k+'/'+signature(e.before));
    }else{
      this.stats.scoped++;
      this.local.set(k+'/'+signature(before),delta);
    }
    return {learned,local:!learned,retained:events.length,cut:review.stats.cut};
  }
}
