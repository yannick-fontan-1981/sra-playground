// Record the origin of individual public edits. Later operations can
// revisit a position without the participant retaining its appearance.
// All questions are made on the actual path. A touch never proves intent.
import {move,gcd,key,unit,vector,sameCommand} from './scene.mjs';

const at=(s,x,y)=>x>=0&&y>=0&&x<s.w&&y<s.h?y*s.w+x:-1;
const partner=(s,t)=>s.kinds.get(t.kind)?.length===1?s.kinds.get(t.kind)[0]:undefined;
const distance=([x,y])=>Math.max(Math.abs(x),Math.abs(y));
export function sweep(scene,t,[x,y]){
  const k=gcd(Math.abs(x),Math.abs(y)),current=new Set(),reached=new Set();
  for(const [a,b]of t.mask)current.add(at(scene,t.x+a,t.y+b));
  for(let j=1;j<=k;j++)for(const [a,b]of t.mask){
    const q=at(scene,t.x+a+j*x/k,t.y+b+j*y/k);
    if(q>=0&&!current.has(q))reached.add(q);
  }
  return reached;
}
export function project(earlier,d){
  if(!earlier||!move(d))return;
  const previous=earlier.used.get(d);
  if(previous)return {v:previous,kind:'known'};
  if(earlier.length)return {v:unit[d].map(k=>k*earlier.length),kind:'derived'};
}
const moving=v=>v.some(Boolean);
export class UseOfEdits{
  constructor(){this.clear()}
  clear(){
    this.origins=new Map();
    this.history=new Map();
  }
  // The choice of command is now known. Its outcome is not.
  propose(s,c){
    const plans=[];
    if(!move(c?.d))return plans;
    for(const t of s.objects){
      if(t.copies!==1)continue;
      const hypothesis=project(this.history.get(t.kind),c.d);
      if(!hypothesis)continue;
      const reached=sweep(s,t,hypothesis.v);
      const sources=new Set();
      for(const k of reached)if(this.origins.has(k))sources.add(this.origins.get(k).at);
      if(sources.size)plans.push({...hypothesis,id:t.i,sources:[...sources]});
    }
    return plans;
  }
  observe(s,c,n,serial,plans){
    const reports=new Map();
    const link=(id,fact)=>{
      const item=reports.get(id)??new Set();
      item.add(fact);reports.set(id,item);
    };
    for(const {sources,kind}of plans)for(const id of sources){
      link(id,'expected');link(id,kind);
    }
    if(!s||!n||!Number.isInteger(c?.d)||c.d<1||c.d>6||s.h!==n.h||s.w!==n.w){
      this.clear();return reports;
    }
    if(move(c.d)){
      for(const t of s.objects){
        if(t.copies!==1)continue;
        const p=partner(n,t);
        if(!p)continue;
        const delta=vector(t.p,p.p);
        if(!moving(delta))continue;
        const plan=plans.find(o=>o.id===t.i),verified=plan&&key(plan.v)===key(delta);
        for(const k of sweep(s,t,delta)){
          const owner=this.origins.get(k);
          if(!owner)continue;
          link(owner.at,'passed');
          if(verified&&plan.sources.includes(owner.at))link(owner.at,'verified');
        }
        const m=this.history.get(t.kind)??{used:new Map()};
        m.used.set(c.d,delta);
        const [dx,dy]=unit[c.d];
        if(dx*delta[0]+dy*delta[1]===distance(delta)&&dx*delta[1]===dy*delta[0])
          m.length=distance(delta);
        this.history.set(t.kind,m);
      }
    }
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
      const prior=s.rows[y][x],next=n.rows[y][x];
      if(prior===next)continue;
      const id=y*s.w+x,origin=this.origins.get(id);
      if(origin){
        if(origin.value!==prior)throw Error('Unobserved change of public material');
        link(origin.at,'overwritten');
        if(sameCommand(origin.command,c))link(origin.at,'repeated');
        else link(origin.at,'different');
        if(next===origin.old)link(origin.at,'restored');
        else link(origin.at,'newValue');
        if(move(c.d)){
          link(origin.at,'direction');
          if(next!==origin.old)link(origin.at,'transformed');
        }
      }
      this.origins.set(id,{at:serial,command:c,old:prior,value:next});
    }
    return reports;
  }
}
