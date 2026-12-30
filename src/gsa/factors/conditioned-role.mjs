// No action index, identity, or observed response is part of the
// description. A rival contributes its own forecast before acting.
import {anticipate} from './scoped-forecast.mjs';

export function circumstances(x,y){
  const a=new Set(x),b=new Set(y);
  const added=[...b].filter(t=>!a.has(t)).length;
  const removed=[...a].filter(t=>!b.has(t)).length;
  const same=y.filter((t,i)=>x[i]===t).length;
  const shared=y.filter(t=>a.has(t)).length;
  return {size:y.length,distinct:b.size,added,removed,kept:b.size-added,
    same,changed:Math.max(x.length,y.length)-same,shared,
    first:x[0]===y[0],last:x.at(-1)===y.at(-1),duplicates:b.size!==y.length,
    order:y.filter(t=>a.has(t)).join()===x.filter(t=>b.has(t)).join(),
    subset:!added,superset:!removed};
}
// Equivalent partitions of this unlabelled menu have identical
// predictions under equality-based rules. Retain one representative.
export function compact(rows){
  if(!rows.length)throw Error('No inputs');
  const known=new Set(),result=rows.map(()=>({}));
  for(const k of Object.keys(rows[0])){
    const codes=new Map(),pattern=[];
    for(const row of rows){
      const u=row[k];
      if(!Object.hasOwn(row,k)||u===undefined)throw Error('Missing predictor');
      if(!codes.has(u))codes.set(u,codes.size);
      pattern.push(codes.get(u));
    }
    const key=pattern.join(',');
    if(codes.size<2||known.has(key))continue;
    known.add(key);
    for(const [i,v]of pattern.entries())result[i][k]=v;
  }
  return result;
}
const majority=xs=>xs.filter(Boolean).length*2>xs.length;
const distance=(t,x)=>Object.keys(t).filter(k=>t[k]!==x[k]).length;

export function prepare(values,origin,masks){
  const context=values.map(t=>circumstances(origin,t));
  const laws=values.map((_,j)=>Object.fromEntries(masks.map((m,i)=>['law'+i,!!(m&(1<<(j+1)))])));
  const combined=(left,right)=>left.map((t,i)=>({...t,...right[i]}));
  const base=laws.map(t=>majority(Object.values(t)));
  const next=laws.slice(1).concat(laws[0]);
  return {base,input:compact(context),votes:compact(laws),mixed:compact(combined(context,laws)),
    shift:compact(combined(context,next))};
}
export function ask(fields,j,observations){
  const available=fields.input.flatMap((_,i)=>i===j?[]:[i]);
  if(!available.length||observations.length!==available.length||
    observations.some(v=>typeof v!=='boolean'))throw Error('Wrong observations');
  const prior=fields.base[j],local=majority(observations);
  const choices={prior,local,latest:observations.at(-1)};
  const distanceTo=available.map(i=>distance(fields.mixed[i],fields.mixed[j]));
  const closest=Math.min(...distanceTo);
  const neighbors=observations.filter((_,i)=>distanceTo[i]===closest);
  choices.nearest=majority(neighbors);
  choices.memory=closest===0?choices.nearest:prior;
  const conflict=observations.some(t=>t!==observations[0]);
  const trace={};
  for(const k of ['input','votes','mixed','shift']){
    const columns=fields[k],history=available.map((i,q)=>({features:columns[i],answer:observations[q]}));
    const trial=conflict?anticipate(history,columns[j],{depth:2,limit:512}):
      {status:'constant',decision:'predict',answer:observations[0],rules:[[]]};
    const decision=trial.answer;
    choices[k]=decision??prior;
    if(k==='mixed'){
      choices.fallback=decision??local;
      choices.once=conflict?(anticipate(history,columns[j],{depth:1,limit:512}).answer??prior):decision;
      choices.onlyConflict=conflict?choices.mixed:prior;
    }
    trace[k]={read:decision!==undefined,decision:trial.decision,status:trial.status,
      rules:trial.rules.length,paired:trial.rules.some(r=>r.length===2),
      needsPair:trial.rules.length>0&&trial.rules.every(r=>r.length===2)};
  }
  return {choices,trace,conflict,novel:closest>0};
}
