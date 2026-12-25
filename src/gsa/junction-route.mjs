import {at} from './port-lattice.mjs';
import {fits,rotate} from './junction-cover.mjs';

export function approach(m,parts,job,limit,allowCrossing=false){
  const {i,x,y,d}=job,foreign=new Map(),p=parts[i];
  for(const [k,b] of parts.entries())if(k!==i)
    for(const c of b.cells){
      const q=at(m,b,c);
      foreign.set(q,c[2]==='port'&&!foreign.has(q));
    }
  const turns=[p];
  while(turns.length<4)turns.push(rotate(turns.at(-1),m.spin));
  const queue=[{x:p.x,y:p.y,t:0,seq:[]}],seen=new Set();
  for(const a of queue){
    if(a.x===x&&a.y===y&&a.t===d)return a.seq;
    if(a.seq.length>=limit)continue;
    for(const op of [5,1,2,3,4]){
      if(op===5&&(p.morph||p.handle))continue;
      const u=a.x+Number(op===4)-Number(op===3),v=a.y+Number(op===2)-Number(op===1);
      const t=op===5?(a.t+1)%4:a.t;
      if(a.seq.length+1+Math.abs(x-u)+Math.abs(y-v)+(d-t+4)%4>limit)continue;
      const s={...turns[t],x:u,y:v};
      if(!fits(m,s))continue;
      const key=(u+v*m.w)*4+t;
      if(seen.has(key))continue;
      seen.add(key);
      if(!allowCrossing&&s.cells.some(c=>{
        const q=at(m,s,c);
        return foreign.has(q)&&!(foreign.get(q)&&c[2]==='port');
      }))continue;
      queue.push({x:u,y:v,t,seq:a.seq.concat(op)});
    }
  }
}
export function schedule(m,target,limit){
  const {jobs,poses}=target;
  let best;
  function build(parts,remaining,list,price){
    if(!remaining.length){
      if(price<(best?.price??Infinity))best={jobs:list,price};
      return;
    }
    const estimate=remaining.reduce((n,t)=>n+t.cost+1,0);
    const active=list.length?-1:m.active;
    for(const j of remaining){
      const budget=Math.min(limit,(best?.price??Infinity)-1)-price-estimate+j.cost+Number(j.i===active);
      if(budget<j.cost)continue;
      const seq=approach(m,parts,j,Math.min(j.cost+6,budget));
      if(!seq)continue;
      const next=parts.slice();next[j.i]=poses[j.i];
      build(next,remaining.filter(t=>t!==j),list.concat([{i:j.i,seq}]),price+seq.length+Number(j.i!==active));
      if(best?.price===target.price)return;
    }
  }
  build(m.parts,jobs,[],0);
  return best;
}
