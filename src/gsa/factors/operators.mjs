// Learn an operation on a support. An observed transition and a
// conjectured inverse have different status, even if they agree.
import {unit} from './scene.mjs';
import {evidence,learnScope} from './interventions.mjs';
export function opposite(d){
  if(!unit[d])return;
  const i=unit.findIndex(v=>v.every((x,j)=>x===-unit[d][j]));
  if(i>0)return i;
}
export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function record(store,d,from,after,ref){
  if(!store.has(d))store.set(d,evidence());
  return learnScope(store.get(d),{sign:'selection',predictions:{whole:from.map((_,i)=>i)}},0,from,after,ref);
}
export function successor(store,d,x,options={}){
  const direct=store.get(d)?.successors.get(x);
  if(direct)return direct.size===1?{v:[...direct][0],assumed:false}:undefined;
  if(options.noInverse)return;
  const back=store.get(opposite(d))?.successors;
  if(!back)return;
  const candidates=[];
  for(const [a,list]of back){
    const reality=store.get(d)?.successors;
    for(const b of list)if(reality?.has(b)&&(!reality.get(b).has(a)||reality.get(b).size!==1))return;
    if(list.size===1&&list.has(x))candidates.push(a);
  }
  if(candidates.length===1)return {v:candidates[0],assumed:true};
}
export function orbit(store,menu,start,options={}){
  const active=[{word:start,path:[],cost:0}];
  const seen=new Set([JSON.stringify(start)]);
  const open=[],limit=options.limit??128;
  for(const item of active){
    for(const d of menu){
      const next=item.word.map(v=>successor(store,d,v,options));
      if(next.some(x=>!x)){open.push({item,d});continue}
      const word=next.map(x=>x.v),key=JSON.stringify(word);
      if(seen.has(key))continue;
      if(seen.size>=limit)return;
      seen.add(key);
      const step={d,word,assumed:next.some(x=>x.assumed)};
      active.push({word,path:item.path.concat(step),cost:item.cost+1});
    }
  }
  return {active,open};
}
export function change(space,wanted){
  const solved=wanted&&space.active.find(t=>same(t.word,wanted));
  if(solved)return solved.path[0];
  const trial=space.open[0];
  if(trial)return trial.item.path[0]??{d:trial.d,probe:true};
}
