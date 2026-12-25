import {lines} from './trace-field.mjs';
import {covers,contacts,geometry} from './trace-mechanics.mjs';

export function coverage(m,a){
  const mask=lines(a);
  let result=0;
  for(const [j,p] of m.marks.entries())if(p.ink===a.ink&&mask.some(k=>covers(k,p)))result|=1<<j;
  return result;
}
export const required=m=>(1<<m.marks.length)-1;
export function fulfilled(m,s){
  return s.parts.reduce((n,a)=>n|coverage(m,a),0)===required(m);
}
const id=a=>[a.x,a.y,a.col,a.row,a.w,a.h,a.ink].join('/');
// A source bearing the current pigment is not a competing change.
// Keep all incompatible writes if the geometry cannot order them.
export function outcomes(m,a,d){
  const b=geometry(m,a,d);
  if(b===a)return [];
  const dyes=[...new Set(contacts(m,b).map(t=>t.colour).filter(v=>v!==a.ink))];
  return dyes.length?dyes.map(ink=>({...b,ink})):[b];
}
export function movement(m,a,d){
  const options=outcomes(m,a,d);
  if(options.length===1)return options[0];
}

function path(t){
  const out=[];
  for(;t.prev;t=t.prev)out.push(t.d);
  return out.reverse();
}
function route(m,a,limit){
  const start={a,n:0},todo=[start],seen=new Set([id(a)]),goals=new Map();
  const inks=new Set([a.ink,...m.sources.map(t=>t.colour)]);
  const upper=m.marks.reduce((n,t,j)=>inks.has(t.ink)?n|1<<j:n,0);
  for(const t of todo){
    const p=coverage(m,t.a);
    if(!goals.has(p)){
      goals.set(p,{...t,p});
      if(p===upper)break;
    }
    if(t.n===limit)continue;
    for(const d of [1,2,3,4]){
      const b=movement(m,t.a,d);
      if(!b)continue;
      const k=id(b);
      if(seen.has(k))continue;
      seen.add(k);
      todo.push({a:b,n:t.n+1,prev:t,d});
    }
  }
  m.visited+=todo.length;
  return [...goals.values()].filter(t=>![...goals.values()].some(r=>r!==t&&(r.p|t.p)===r.p&&r.n<=t.n));
}
// Compute the set of contributions each body can supply. Minimise total
// costs of joint covers, keeping alternative geometries until assignment.
export function solution(m,limit){
  m.visited=0;
  let wave=new Map([[0,{cost:0,p:0,legs:[]}]]);
  for(const a of m.s.parts){
    const options=route(m,a,limit);
    const next=new Map();
    for(const t of wave.values())for(const e of options){
      const cost=t.cost+e.n,q=t.p|e.p;
      if(cost>limit||next.get(q)?.cost<=cost)continue;
      next.set(q,{cost,p:q,legs:t.legs.concat({mask:e.p,goal:e.a,actions:path(e)})});
    }
    wave=next;
  }
  const plan=wave.get(required(m));
  if(plan)return {...plan,examined:m.visited};
}
