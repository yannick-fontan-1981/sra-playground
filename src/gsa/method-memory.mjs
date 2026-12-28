import {at,unit} from './factors/scene.mjs';
import {inverse} from './identity-inquiry.mjs';

// A procedure operates on equivalence classes of samples in the command
// frame. Only a live binding contains colours, positions or distances.
const vec=c=>unit[Number(c.at(-1))];
const eq=(a,b)=>a.every((v,i)=>v===b[i]);
export function sample(rows,p,d,command){
  const [x,y]=vec(command),r=(d-1)/2;
  return [[0,0],[x,y],[-x,-y],[-y,x],[y,-x]].map(v=>{
    const [i,j]=at(p,v,r);
    return rows[j]?.[i];
  });
}
export const pattern=a=>a.map(v=>a.indexOf(v)).join('');
const rotations=[[1,2,3,4],[2,1,4,3],[3,4,2,1],[4,3,1,2]];
export const congruent=(a,b)=>a[0]===b[0]&&rotations.some(order=>order.every((k,i)=>a[k]===b[i+1]));
export const transition=(before,after,centre,d,command)=>{
  const dest=at(centre,vec(command),d);
  const carried=sample(after,dest,d,command);
  if(carried.includes(undefined)||new Set(carried).size<2)return;
  if(!congruent(carried,sample(before,centre,d,command))||
    congruent(carried,sample(after,centre,d,command))||
    congruent(carried,sample(before,dest,d,command)))return;
  const changed=point=>{
    const a=sample(before,point,d,command),b=sample(after,point,d,command);
    return a.filter((v,i)=>v!==b[i]).length;
  };
  return {centre,dest,d,carried,command,support:Math.min(changed(centre),changed(dest))};
};
export function returned(h,rows){
  const actual=sample(rows,h.centre,h.d,inverse(h.command));
  const departure=sample(rows,h.dest,h.d,inverse(h.command));
  return {actual,departed:!congruent(h.carried,departure),hit:eq(actual,h.carried)&&!congruent(h.carried,departure)};
}
const gaps=['unlocated','fixed-origin','partial-mask','rival-role','no-source','multiple-sources','rival'];
const methods=['rebound','moving-origin-supported','fragment-supported','role-revised','recall'];
const valid=r=>r&&methods.includes(r.method)&&gaps.includes(r.gap)&&
  typeof r.layout==='string'&&/^[0-4]{5}$/.test(r.layout)&&pattern([...r.layout])===r.layout&&r.layout!=='00000'&&
  Number.isInteger(r.support)&&r.support>=1&&r.support<=5&&typeof r.hit==='boolean'&&(r.method==='recall'||r.hit)&&
  Array.isArray(r.refs)&&r.refs.length===3&&r.refs.every(t=>typeof t==='string'&&t.length>0&&t.length<=256)&&
  r.refs[0]!==r.refs[1]&&(!r.hit||r.refs[1]!==r.refs[2]);
const id=r=>JSON.stringify([r.layout,r.refs]);
export class MethodMemory {
  #records=new Map();
  constructor(data={version:1,records:[]}){
    if(data?.version!==1||!Array.isArray(data.records)||data.records.length>2048)throw Error('invalid method memory');
    for(const r of data.records)this.record(r);
  }
  record(r){
    if(!valid(r))throw Error('invalid method evidence');
    const {layout,method,refs,gap,hit,support}=r;
    const k=id(r);
    if(this.#records.has(k)||this.#records.size>=2048)return false;
    this.#records.set(k,{layout,method,refs:[...refs],gap,hit,support});
    return true;
  }
  checkpoint(){return {version:1,records:structuredClone([...this.#records.values()])};}
  // Compile a repair only when its inverse really carried the same
  // relation. No incorrect guesses or untested forecasts count as seeds.
  learn(path,review){
    const {status:method}=review;
    const gap={rebound:'unlocated','moving-origin-supported':'fixed-origin',
      'fragment-supported':'partial-mask','role-revised':'rival-role'}[method];
    if(!gap||path.length<2)return;
    const [out,back]=path.slice(-2);
    const p=review.actor??review.centre;
    const q=review.displaced??review.revision?.returnWitness?.centre??out.motion?.dest;
    if(!p||!q||back.command!==inverse(out.command)||out.to!==back.from)return;
    const d=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
    if(d<3||d%2!==1||!eq(at(p,vec(out.command),d),q))return;
    const h=transition(out.before,out.after,p,d,out.command);
    if(!h||!returned(h,back.after).hit)return;
    const r={method,gap,support:h.support,layout:pattern(h.carried),refs:[out.from,out.to,back.to],hit:true};
    if(valid(r)&&this.record(r))return r;
  }
  usable(){return true;}
  mayAdapt(source,seeds){return seeds>=2;}
  rules(gap,adapt=false){
    const groups=new Map();
    for(const r of this.#records.values()){
      if(!this.usable(r)||r.method==='recall'&&r.gap!==gap)continue;
      if(!groups.has(r.layout))groups.set(r.layout,{layout:r.layout,sources:{},misses:0,min:5});
      const g=groups.get(r.layout);
      if(!r.hit)g.misses++;
      else if(r.method!=='recall'){
        g.sources[r.method]=(g.sources[r.method]??0)+1;
        g.min=Math.min(g.min,r.support);
      }
    }
    // Try moving one sampled role at a time. This conserves the learned
    // partition sizes, without telling the learner which slot is a marker.
    if(adapt)for(const source of [...groups.values()]){
      const seeds=Object.values(source.sources).reduce((a,b)=>a+b,0);
      if(seeds<=source.misses||!this.mayAdapt(source,seeds))continue;
      for(let i=0;i<5;i++)for(let j=0;j<i;j++){
        const a=[...source.layout];
        [a[i],a[j]]=[a[j],a[i]];
        const layout=pattern(a);
        const old=groups.get(layout);
        if(old&&(Object.keys(old.sources).length||old.adapted))continue;
        groups.set(layout,{layout,sources:source.sources,min:source.min,misses:old?.misses??0,
          adapted:{from:source.layout,swap:[i,j]}});
      }
    }
    // A transferred success never votes itself into existence. Suspend
    // locally when there are as many failed tests as original witnesses.
    return [...groups.values()].map(g=>({...g,active:g.adapted?g.misses===0:Object.values(g.sources).reduce((a,b)=>a+b,0)>g.misses}));
  }
  seek(event,before,after,gap,budget,adapt=false){
    const rules=this.rules(gap,adapt);
    const active=new Map(rules.filter(r=>r.active).map(r=>[r.layout,r.min]));
    if(!active.size)return {rules,matches:[]};
    // Allow one occluded sample but require a moving majority.
    return {rules,...enumerate(event,before,after,budget,h=>
      active.has(h.layout)&&h.support>=Math.max(3,active.get(h.layout)-1))};
  }
}

// Auditing a source must also find competitors outside the learned vocabulary.
export function enumerate(event,before,after,budget,accept){
  const matches=[];
  if(event.changes.length>budget.maxDelta)return {matches,limit:'delta'};
  // At least one of the five outgoing samples must have changed.
  for(let d=3;d<=budget.maxStride;d+=2){
    const seen=new Set();
    for(const {p} of event.changes)for(const v of unit){
      const centre=at(p,v,(d-1)/2),k=centre.join();
      if(seen.has(k))continue;
      seen.add(k);
      const h=transition(before,after,centre,d,event.command);
      if(!h)continue;
      h.layout=pattern(h.carried);
      if(accept(h))matches.push(h);
      if(matches.length>budget.candidates)return {matches:[],limit:'candidates'};
    }
  }
  return {matches};
}
