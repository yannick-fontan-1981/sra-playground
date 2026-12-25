import {directions,range} from './law-program.mjs';

export const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const matches=(m,s)=>equal(m.goal,s.raster);
const unit=i=>1n<<BigInt(i);
const bits=indices=>indices.reduce((a,i)=>a|unit(i),0n);
const slots=m=>range(m.n*m.n);
export const family=(pose,apply)=>pose.join(',')+'/'+apply;
export function imprint(m,pose,apply){
  const override=m.measured?.get(family(pose,apply));
  if(override)return override;
  const n=m.n,[dx,dy]=pose;
  return slots(m).filter(q=>{
    const x=q%n,y=Math.floor(q/n);
    const a=dx*(2*x+1-n)+dy*(2*y+1-n);
    if(apply==='face')return a>=0;
    if(!m.detail||dx&&dy)return false;
    const across=Math.abs((dx?y:x)*2+1-n);
    return across<m.detail.width&&a>n-2*m.detail.depth;
  });
}
export function turn(pose,d){
  const p=pose.map((x,i)=>x+directions[d][i]);
  return p.every(x=>Math.abs(x)<=1)&&p.some(Boolean)?p:pose;
}
export function orbitPath(source,target){
  const seen=new Set([source.join()]),queue=[{p:source,steps:[]}];
  for(const {p,steps}of queue){
    if(equal(p,target))return steps;
    for(let d=1;d<=4;d++){
      const u=turn(p,d);
      if(seen.has(u.join()))continue;
      seen.add(u.join());queue.push({p:u,steps:steps.concat(d)});
    }
  }
}
export function applyLayer(m,s,t){
  if(t.d)return {...s,pose:turn(s.pose,t.d)};
  if(t.ink!=null&&!t.apply)return {...s,ink:t.ink};
  if(!t.apply)return s;
  const raster=s.raster.slice();
  for(const i of imprint(m,s.pose,t.apply))raster[i]=s.ink;
  return {...s,raster};
}

// Read the last visible layer first. A formerly correct background
// point may itself require repainting on top of an earlier imprint.
// Memoize both what is still exposed and where the next job begins.
export function arrange(m,s,limit){
  const cells=slots(m),byInk=new Map(),operators=[];
  const unresolved=bits(cells.filter(i=>m.goal[i]!==s.raster[i]));
  for(const ink of new Set(m.goal))byInk.set(ink,bits(cells.filter(i=>m.goal[i]===ink)));
  for(const x of [-1,0,1])for(const y of [-1,0,1])if(x||y){
    const pose=[x,y];
    for(const apply of ['face','detail']){
      const indices=imprint(m,pose,apply);
      if(indices.length)operators.push({pose,apply,mask:bits(indices),indices});
    }
  }
  const memo=new Map(),distances=new Map();
  const travel=(a,b)=>{
    if(!b)return 0;
    const key=a.pose.join()+'/'+b.pose.join();
    if(!distances.has(key))distances.set(key,orbitPath(a.pose,b.pose).length);
    return distances.get(key)+Number(a.ink!==b.ink);
  };
  function cover(visible,next){
    if(!(visible&unresolved))return {cost:travel(s,next),jobs:[]};
    const key=visible.toString(16)+'/'+(next?next.pose.join()+'@'+next.ink:'');
    if(memo.has(key))return memo.get(key);
    let best;
    for(const op of operators){
      const top=visible&op.mask;
      if(!top)continue;
      const ink=m.goal[op.indices.find(i=>top&unit(i))];
      if((top&byInk.get(ink))!==top)continue;
      const job={pose:op.pose,apply:op.apply,ink};
      const before=cover(visible^top,job);
      if(!before)continue;
      const cost=before.cost+1+travel(job,next);
      if(cost<=limit&&(!best||cost<best.cost||cost===best.cost&&before.jobs.length+1<best.jobs.length)){
        const hidden=op.indices.filter(i=>!(top&unit(i))).length;
        best={cost,jobs:[...before.jobs,{...job,hidden,area:op.indices.length}]};
      }
    }
    memo.set(key,best);
    return best;
  }
  const result=cover(bits(cells));
  if(!result)return;
  let t=s;
  for(const job of result.jobs)t=applyLayer(m,{...t,pose:job.pose,ink:job.ink},job);
  if(!matches(m,t))return;
  return {...result,states:memo.size};
}
