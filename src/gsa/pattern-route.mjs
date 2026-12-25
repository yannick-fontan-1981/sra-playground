import {arrived,draw,effect} from './pattern-actions.mjs';

const key=s=>[s.x,s.y,s.n,s.d,s.open,s.target,s.taken,s.mask].join('/');
export const site=(s,card)=>[s.x,s.y,s.n,s.d,s.open,s.target,card.mask].join('/');
export function route(m,limit){
  const waves=Array.from({length:limit+1},()=>[]);
  const costs=new Map(),options=[1,2,3,4].map(d=>({d})).concat(m.cards.map(card=>({card})));
  const arts=new Map();
  const root={s:m.s,cost:0};
  waves[0].push(root);costs.set(key(root.s),0);
  const finish=t=>{
    const groups=[];
    for(;t.prev;t=t.prev)groups.push(t);
    const path=[];
    for(const n of groups.reverse()){
      if(n.op.d)path.push(n.op);
      else for(const i of n.steps)path.push({i});
    }
    return {path,seen:costs.size,chain:groups.filter(t=>t.op.card).map(t=>
      ({effect:t.op.card.effect,before:t.prev.s,after:t.s,at:t.cost}))};
  };
  for(let i=0;i<=limit;i++)for(const t of waves[i]){
    if(i!==costs.get(key(t.s)))continue;
    if(arrived(m,t.s))return finish(t);
    for(const op of options){
      let steps;
      if(op.card){
        if(m.failed?.has(site(t.s,op.card)))continue;
        const label=t.s.mask+'/'+op.card.mask;
        if(!arts.has(label))arts.set(label,draw(m,t.s.mask,op.card));
        steps=arts.get(label);
        if(!steps?.length)continue;
      }
      const cost=t.cost+(steps?.length??1);
      if(cost>limit)continue;
      const s=effect(m,t.s,op),k=key(s);
      if(costs.get(k)<=cost)continue;
      costs.set(k,cost);
      waves[cost].push({s,cost,prev:t,op,steps});
    }
  }
}
