import {samePlace,stamp} from './instruction-effects.mjs';

const overlaps=(a,b)=>a.x<b.x+b.w&&a.y<b.y+b.h&&a.x+a.n>b.x&&a.y+a.n>b.y;
const safe=(m,t)=>t.n>0&&t.x>=m.field.x&&t.y>=m.field.y&&
  t.x+t.n<=m.field.x+m.field.w&&t.y+t.n<=m.field.y+m.field.h&&
  !m.blocks.some(b=>overlaps(t,{...b,w:m.pitch,h:m.pitch}));
export function advance(m,s,e,i){
  if(!s||!e)return;
  const t={...s};
  if(e.kind==='translate'){t.x+=e.dx*m.pitch;t.y+=e.dy*m.pitch}
  if(e.kind==='resize')t.n+=e.dn*m.pitch;
  if(e.kind==='turn')t.d=(t.d+e.turn)%4;
  if(e.kind==='paint')t.ink=e.ink;
  if(!safe(m,t))return;
  if(m.beams.some((b,j)=>m.clock?.[i]?.[j]&&overlaps(t,b)))return;
  return t;
}
export function predict(m,start,code){
  let t=start;
  const series=[];
  for(const [i,w] of code.entries()){
    const e=m.book.get(w)?.effect;
    if(!e)return;
    t=advance(m,t,e,i);
    series.push(t);
  }
  const won=stamp(t)===stamp(m.goal);
  const next=t&&(won||m.pads.some(a=>samePlace(t,a)))?t:start;
  return {series,won,next};
}
export function edits(from,to){
  const a=[];
  for(let i=0;i<from.length;i++)for(let j=0;j<from[i].length;j++)
    if(from[i][j]!==to[i][j])a.push([i,j]);
  return a;
}
const cost=(a,b)=>{
  let n=0;
  for(let j=0;j<a.length;j++)n+=Number(a[j]!==b[j]);
  return n;
};
export const forbidden=(s,words)=>stamp(s)+'/'+words.join();
function programs(m,origin,stats){
  // Retain distinct spellings when the next launch can reuse their bits.
  // A single cheapest path per position loses that information.
  const keep=m.pads.length?24:1;
  let open=[{s:origin.start,words:[],charge:0}];
  for(const [i,old] of origin.words.entries()){
    const group=new Map();
    for(const q of open)for(const [w,{effect}] of m.book){
      stats.evaluated++;
      const t=advance(m,q.s,effect,i);
      if(!t)continue;
      const key=stamp(t),charge=q.charge+cost(w,old);
      const best=group.get(key)??[];
      if(best.length===keep&&best.at(-1).charge<=charge)continue;
      best.push({s:t,words:[...q.words,w],charge});
      best.sort((a,b)=>a.charge-b.charge);
      if(best.length>keep)best.pop();
      group.set(key,best);
    }
    open=[...group.values()].flat();
  }
  return open.filter(q=>!m.banned?.has(forbidden(origin.start,q.words))&&
    (stamp(q.s)===stamp(m.goal)||m.pads.some(p=>samePlace(p,q.s))));
}
export function compose(m,limit=Infinity){
  const stats={evaluated:0,programs:0};
  const root={start:m.s,words:m.words,cost:0,route:[],visited:[stamp(m.s)]};
  let open=[root],best;
  const memo=new Map();
  while(open.length){
    const next=new Map();
    for(const q of open){
      if(q.cost+1>limit||q.cost+1>=best?.cost)continue;
      for(const t of programs(m,q,stats)){
        stats.programs++;
        const total=q.cost+t.charge+1;
        if(total>limit||total>=best?.cost)continue;
        const id=stamp(t.s),route=q.route.concat([{start:q.start,words:t.words,end:t.s,edits:t.charge}]);
        if(id===stamp(m.goal)){best={cost:total,route};continue}
        if(q.visited.includes(id))continue;
        const k=forbidden(t.s,t.words);
        if(memo.get(k)<=total)continue;
        memo.set(k,total);
        const a=next.get(id)??[];
        a.push({start:t.s,words:t.words,cost:total,route,visited:q.visited.concat(id)});
        next.set(id,a);
      }
    }
    open=[...next.values()].flatMap(a=>a.sort((a,b)=>a.cost-b.cost).slice(0,8));
  }
  if(best)return {...best,stats};
}
