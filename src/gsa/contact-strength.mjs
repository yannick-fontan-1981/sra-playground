// Bound what a participant can move. The lower bound is witnessed by
// displacing a whole train. A refusal with a clear landing gives a possible
// upper bound. Do not constrain a new scene on inconsistent bounds.
import { relayAxes } from '../sic/observed-relay-plan.ts';

const occupied=(state,p)=>state.actors.includes(p)||state.loads.includes(p)||state.reflectors.includes(p);
export class Capacity {
  constructor(knowledge){
    this.k=knowledge;
    this.data=new Map();
  }
  observe({model:m,role,before:s,after:x,actor:i,axis:d,ref,source}){
    if(!relayAxes.includes(d))return;
    const origin=s.actors[i];
    let q=origin+d;
    const cells=[];
    while(occupied(s,q)){cells.push(q);q+=d;}
    if(!cells.length||cells.some(p=>s.actors.includes(p)))return;
    if(m.gates.some(g=>cells.includes(g.cell)||q===g.cell))return;
    if(!m.floor.has(q)&&!m.water.has(q)&&!s.supports.includes(q))return;
    if(m.water.has(q)&&!s.supports.includes(q)&&s.reflectors.includes(q-d))return;
    const count=cells.length;
    const moved=x.actors[i]===origin+d&&cells.every(p=>occupied(x,p+d)||x.supports.includes(p+d));
    const refused=x.actors[i]===origin&&cells.every(p=>occupied(x,p));
    if(!moved&&!refused)return;
    const samples=this.data.get(role)??[];
    if(samples.some(v=>v.count===count&&v.moved===moved))return;
    const id=this.k.expect({subject:role,relation:'can-displace',object:count,scope:'universe',
      when:{configuration:'aligned train',free:true},alternative:'depends on contact type or landing'});
    this.k.justify(id,moved,{ref,source,kind:'train',cells,q});
    samples.push({count,moved,id});
    this.data.set(role,samples);
  }
  bounds(role) {
    const samples=this.data.get(role)??[];
    const min=Math.max(0,...samples.filter(v=>v.moved).map(v=>v.count));
    const max=Math.min(Infinity,...samples.filter(v=>!v.moved).map(v=>v.count-1));
    if(min>max)return {min:0,max:Infinity,conflict:true,proofs:[]};
    return {min,max,proofs:samples.filter(v=>v.moved?v.count===min:v.count===max+1).map(v=>v.id)};
  }
  project(roles,prior,pulls) {
    const bounds=roles.map(role=>this.bounds(role));
    const capacity=prior.map((value,i)=>{
      const {min,max}=bounds[i];
      const adverse=pulls.some(x=>x.actor===i);
      return Math.max(min,Math.min(max,adverse?0:value));
    });
    return {capacity,bounds};
  }
}

// A blocked route can justify testing a longer train with a participant
// already seen to move a shorter one. Try the smallest untested increment.
export function lift(m,s,bounds) {
  const bodies=[...s.loads,...s.reflectors];
  const longest=Math.max(0,...bodies.flatMap(p=>relayAxes.map(d=>{
    let q=p,n=0;
    while(bodies.includes(q)){n++;q+=d;}
    return n;
  })));
  const trained=bounds.flatMap(({min,max,proofs},i)=>
    min>=m.capacity[i]&&min>0&&min<longest&&min<max?[{actor:i,next:min+1,proofs}]:[]);
  return trained.sort((a,b)=>b.next-a.next);
}
