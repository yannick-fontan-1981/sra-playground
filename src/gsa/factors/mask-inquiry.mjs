// Can an operation that preserves X be restoring it? Imagine that G
// enables restoration, then look for an earlier means of withdrawing G
// without also withdrawing X. All names belong to this episode.
import {populations} from './evolving-measures.mjs';
import {opKey} from './effects.mjs';

export function facets(s){
  const a=new Set();
  for(const [group,m]of Object.entries(populations(s)))for(const [key,n]of m){
    if(n<1||String(key).length>72)continue;
    a.add(group+'/'+key);
    if(n>=2)a.add('multiple/'+group+'/'+key);
  }
  for(const t of s.objects){
    a.add('row/'+t.color+'/'+t.p[1]);
    a.add('column/'+t.color+'/'+t.p[0]);
    a.add('site/'+t.color+'/'+t.p.join(','));
  }
  return a;
}
export const spatial=k=>/^(row|column|site)\//.test(k);
const sym=(a,b)=>[...a].filter(k=>!b.has(k)).concat([...b].filter(k=>!a.has(k)));
const better=(u,v)=>{
  if(!v)return true;
  for(const [i,n]of u.rank.entries())if(n!==v.rank[i])return n>v.rank[i];
  return false;
};
const code=r=>JSON.stringify([r.x,r.g]);
export const conditionName=code;
export function forecasts(question,x,g){
  const {u,mask}=question;
  return g===mask?[u,u]:[x,!u];
}
export function accepts(history,question){
  const {x,g}=question;
  for(const t of history){
    const proposed=forecasts(question,t.before.has(x),t.before.has(g));
    if(proposed.some(v=>v!==t.after.has(x)))return false;
  }
  return true;
}
// Observations about the producer are counted only in the configuration
// which the proposed experiment must attain or preserve.
function record(history,x,u,g,mask){
  let changes=0,keeps=0,other=0;
  for(const t of history){
    if(t.before.has(x)!==u||t.before.has(g)!==mask)continue;
    if(t.after.has(x)!==u)other++;
    else if(t.after.has(g)!==mask)changes++;
    else keeps++;
  }
  return {changes,keeps,other};
}
export function concealment(history,current,menu,{commands=10,features=24}={},asked=new Set()){
  const by=new Map(),moving=new Map();
  for(let i=history.length-1;i>=0;i--){
    const t=history[i],id=opKey(t.c);
    if(menu.includes(t.c.d)){
      if(!by.has(id)&&by.size<commands)by.set(id,[]);
      by.get(id)?.push(t);
    }
    for(const k of t.diff)if(!moving.has(k))moving.set(k,moving.size);
  }
  if(by.size<3||moving.size<2)return {};
  const priority=k=>Number(spatial(k))*moving.size+moving.get(k);
  const narrow=a=>[...a].sort((x,y)=>priority(x)-priority(y)).slice(0,features);
  const pool=narrow(moving.keys()),candidates={};
  const producers=new Map();
  for(const [key,rows]of by){
    const seen=new Set();
    for(const row of rows)for(const g of row.diff)
      if(row.before.has(g)===current.has(g))seen.add(g);
    producers.set(key,narrow(seen));
  }
  for(const [id,examples]of by){
    const allChanged=new Set(examples.flatMap(t=>t.diff));
    const properties=[...new Set([...narrow(allChanged),...pool])];
    for(const x of properties){
      const u=current.has(x);
      let creates=0,maintains=0;
      for(const t of examples)if(t.after.has(x)===u){
        if(t.before.has(x)===u)maintains++;else creates++;
      }
      if(!maintains)continue;
      const name=creates?'strong':'weak';
      for(const [b,rows]of by){
        if(b===id)continue;
        for(const g of producers.get(b)){
          if(g===x)continue;
          const mask=current.has(g),q={x,u,g,mask};
          if(asked.has(code(q))||!accepts(examples,q))continue;
          const effect=record(rows,x,u,g,mask);
          if(!effect.changes)continue;
          let other,stable;
          for(const [c,trials]of by){
            if(c===id||c===b)continue;
            const s=record(trials,x,u,g,mask);
            const t={key:c,rank:[s.keeps>0?1:0,s.keeps-s.changes-s.other,s.keeps]};
            if(better(t,other)){other=t;stable=s}
          }
          if(!other)continue;
          const ranked={...q,a:examples[0].c,b:rows[0].c,c:by.get(other.key)[0].c,
            creates,maintains,effect,stable,spatial:spatial(x)||spatial(g),
            rank:[Number(stable.keeps>0),effect.changes/(effect.changes+effect.keeps+effect.other),
              Math.min(creates,maintains),Math.min(effect.changes,stable.keeps),-Number(spatial(x))-Number(spatial(g)),
              creates+maintains,effect.changes]};
          if(better(ranked,candidates[name]))candidates[name]=ranked;
        }
      }
    }
  }
  return candidates;
}
export class MaskInquiry{
  constructor(limits={}){this.limits=limits;this.clear()}
  clear(){this.history=[]}
  observe(before,c,after){
    if(!before||!after||!(c.d>0&&c.d<=6))return this.clear();
    this.history.push({c,before,after,diff:sym(before,after)});
    if(this.history.length>(this.limits.window??40))this.history.shift();
  }
  ask(current,menu,asked){return concealment(this.history,current,menu,this.limits,asked)}
}
