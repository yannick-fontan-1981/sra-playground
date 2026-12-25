import {directions,adjacent,diffuse} from './flow-network.mjs';

function distances(m,i,q,limit){
  const paths=new Map([[q,[]]]),dirs=directions(m);
  for(const [at,p]of paths){
    if(p.length===limit)continue;
    for(let d=1;d<=4;d++){
      const x=at+dirs[d];
      if(paths.has(x)||!adjacent(m.w,at,dirs[d])||!m.bodies[i].legal.has(x))continue;
      paths.set(x,p.concat({d}));
    }
  }
  paths.delete(q);
  return paths;
}
function score(m,report,cost){
  let value=cost*.7+report.leaks*2+report.crossings*1.5;
  const w=m.w;
  // Work backwards from an opening. A trace alongside the receiver
  // cannot substitute for the right incidence into its pocket.
  for(let i=0;i<m.cups.length;i++){
    if(report.caught&1<<i)continue;
    const {hole:q,d}=m.cups[i],x=q%w,y=Math.floor(q/w);
    let distance=w*1.5;
    for(let j=0;j<report.end;j++){
      const at=m.queue[j],a=x-at%w,b=y-Math.floor(at/w);
      const along=Math.abs(d)===1?a:b,across=Math.abs(d)===1?b:a;
      const wrong=m.headings[j]!==d;
      const delta=wrong?w*.6+Math.abs(across)+Math.abs(along)*.35:
        Math.abs(across)*2+Math.abs(along)*.16+(along*d<0?w/2:0);
      if(delta<distance)distance=delta;
    }
    value+=w+distance;
  }
  return value;
}
function contact(m,t,i){
  const overlap=new Set();
  for(let j=0;j<t.s.pos.length;j++)if(j!==i)
    for(const d of m.bodies[j].mask)overlap.add(t.s.pos[j]+d);
  const q=t.s.pos[i],b=m.bodies[i];
  for(const d of b.mask)if(!overlap.has(q+d)&&d!==b.source)return {q:q+d};
}
function finish(z,count,m){
  const path=[];
  const chain=[];
  for(let t=z;t.prev;t=t.prev){
    chain.unshift({body:t.i,at:t.s.pos[t.i],caught:t.caught,cost:t.cost});
    path.unshift(...t.actions);
  }
  path.push({release:true});
  const prediction=diffuse(m,z.s,true);
  return {path,chain,count,prediction};
}
// Once an arrangement covers all openings, try removing one adjustment
// at a time. Recompute the selection order and the entire flow on each
// cheaper candidate because two components can mask each other.
function pare(m,best,paths,count){
  function schedule(pos,t){
    const indices=t.s.pos.flatMap((q,i)=>q!==pos[i]?[i]:[]);
    if(!indices.length)return t;
    indices.sort((a,b)=>Number(b===t.s.focus)-Number(a===t.s.focus));
    for(const i of indices){
      const pick=t.s.focus!==i,select=pick?contact(m,t,i):undefined;
      if(pick&&!select)continue;
      const steps=paths[i].get(pos[i]),actions=pick?[select,...steps]:steps;
      const s={pos:t.s.pos.with(i,pos[i]),focus:i},r=diffuse(m,s);
      const result=schedule(pos,{s,prev:t,i,actions,cost:t.cost+actions.length,caught:r.caught});
      if(result)return result;
    }
  }
  const start={s:m.s,cost:0};
  for(;;){
    const old=best;
    best=schedule(old.s.pos,start)??old;
    for(let i=0;i<paths.length;i++){
      const length=paths[i].get(best.s.pos[i])?.length;
      if(!length)continue;
      for(const [q,path] of [[m.s.pos[i],[]],...paths[i]]){
        if(path.length>=length)break;
        const pos=best.s.pos.with(i,q);
        count++;
        if(!diffuse(m,{pos}).won||m.rejected?.has(String.fromCharCode(...pos)))continue;
        const updated=schedule(pos,start);
        if(updated&&updated.cost<best.cost){best=updated;break}
      }
    }
    if(best.cost>=old.cost)return finish(old,count,m);
  }
}
export function design(m,limit,width=96){
  const root={s:m.s,cost:0,used:0};
  if(!m.rejected?.has(String.fromCharCode(...root.s.pos))&&diffuse(m,root.s).won)return finish(root,1,m);
  const paths=m.bodies.map((_,i)=>distances(m,i,m.s.pos[i],limit-1));
  let wave=[root],count=0,best;
  const seen=new Map();
  for(let step=0;step<m.bodies.length;step++){
    const next=[];
    for(const t of wave)for(let i=0;i<m.bodies.length;i++){
      if(t.used&1<<i)continue;
      const pick=t.s.focus!==i,select=pick?contact(m,t,i):undefined;
      if(pick&&!select)continue;
      const base=t.cost+Number(pick);
      for(const [q,steps]of paths[i]){
        const cost=base+steps.length;
        if(cost>=limit||best&&cost>=best.cost)break;
        const s={pos:t.s.pos.with(i,q),focus:i},key=String.fromCharCode(...s.pos);
        if(seen.get(key)<=cost)continue;
        seen.set(key,cost);
        const r=diffuse(m,s);
        count++;
        if(r.unsupported.length)continue;
        const node={s,i,cost,actions:pick?[select,...steps]:steps,prev:t,used:t.used|1<<i,caught:r.caught};
        if(r.won&&!m.rejected?.has(key)){best=node;continue}
        if(best)continue;
        node.score=score(m,r,cost);
        node.signature=[node.used,r.caught,r.turns,r.splits,r.leaks].join();
        next.push(node);
      }
    }
    if(best)return pare(m,best,paths,count);
    if(!next.length)break;
    next.sort((a,b)=>a.score-b.score);
    const diversity=new Map();
    for(const t of next){
      const k=diversity.get(t.signature)??0;
      diversity.set(t.signature,k+1);
      t.score+=k*m.w/5;
    }
    next.sort((a,b)=>a.score-b.score);
    wave=next.slice(0,width);
  }
}
