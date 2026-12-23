// Intentions compiled from competing assignments of visible roles.
// The planner receives anonymous rasters and only public action returns.
import {parts,dirs} from './causal-relations.mjs';

const key=(x,y)=>x+','+y;
const adjacent=(a,d,p)=>key(a.x+p*dirs[d][0],a.y+p*dirs[d][1]);
const available=(b,id)=>b.o.available_action_refs.includes('ACTION'+id);
const count=(a,c)=>a.reduce((n,x)=>n+Number(x===c),0);
function square(rows,x,y,n){
 const d=(n-1)/2;
 return rows.slice(y-d,y+d+1).flatMap(l=>l.slice(x-d,x+d+1));
}
const center=p=>[p.x+(p.w-1)/2,p.y+(p.h-1)/2];
function scene(rows,x,y,pitch){
 return {rows,pitch,origin:key(x,y),nodes:new Map(),barriers:new Set(),actions:new Map(),targets:[]};
}
function scan(m,n,visit){
 const [x,y]=m.origin.split(',').map(Number),r=(n-1)/2;
 for(let j=y%m.pitch;j<m.rows.length-r;j+=m.pitch){
   for(let i=x%m.pitch;i<m.rows[0].length-r;i+=m.pitch){
    if(i<r||j<r)continue;
    const cell={x:i,y:j,key:key(i,j)},pixels=square(m.rows,i,j,n);
    if(visit(cell,pixels))m.nodes.set(cell.key,cell);
   }
 }
}
const actorCandidates=shapes=>shapes.filter(s=>s.w===s.h&&s.w%2&&s.w>=3&&s.w<=9&&s.size===s.w*s.w-1);
function islands(rows,shapes){
 const options=[];
 for(const actor of actorCandidates(shapes)){
  const n=actor.w,pitch=n+2,[x,y]=center(actor);
  const m=scene(rows,x,y,pitch);
  const plain=shapes.filter(a=>a.w===n&&a.h===n&&a.size===n*n&&
    (a.x-actor.x)%pitch===0&&(a.y-actor.y)%pitch===0);
  if(plain.length<6||new Set(plain.map(a=>a.ink)).size!==1||plain[0].ink===actor.ink)continue;
  const floor=plain[0].ink,rim=rows[actor.y-1]?.[actor.x-1];
  if(rim===undefined||rim===floor)continue;
  const outline=shapes.filter(s=>s.w===pitch&&s.h===pitch&&s.size===4*(pitch-1)&&
    (s.x+1-actor.x)%pitch===0&&(s.y+1-actor.y)%pitch===0);
  if(!outline.length)continue;
  const jobs=[];
  scan(m,pitch,(a,pixels)=>{
    if(outline.some(s=>at(center(s),a))){
      m.targets.push(a.key);return true;
    }
    if(a.key===m.origin)return true;
    const inner=square(rows,a.x,a.y,n);
    if(inner.every(k=>k===floor))return true;
    if(!pixels.includes(rim))return false;
    const unusual=pixels.filter(v=>v!==floor&&v!==rim);
    const ink=unusual[0];
    if(!unusual.length||unusual.some(v=>v!==ink)||unusual.length<3)return false;
    jobs.push({ink,site:a.key,ground:count(pixels,floor),size:unusual.length});
    return true;
  });
  if(jobs.length<1||jobs.filter(v=>v.ground).length>7||m.targets.length>5)continue;
  for(const u of jobs){
    const partner=jobs.find(v=>v!==u&&v.ink===u.ink&&v.ground>u.ground);
    if(partner)m.actions.set(u.site,{requires:partner.site});
    else if(u.ground>0)m.actions.set(u.site,{operate:true,ink:u.ink});
    else if(u.size<pitch*(pitch-1))m.actions.set(u.site,{unknownLock:u.ink});
    else m.nodes.delete(u.site);
  }
  if(!m.actions.size)continue;
  options.push({...m,kind:'prepare',actor});
 }
 return options;
}
function at([x,y],p){return x===p.x&&y===p.y}
function wiring(rows,shapes){
 const options=[];
 for(const actor of actorCandidates(shapes)){
   const [x,y]=center(actor),n=actor.w,pitch=n+1;
   const rims=shapes.filter(s=>s.ink===actor.ink&&s.w===n+2&&s.h===n+2&&
     (s.x+1-actor.x)%pitch===0&&(s.y+1-actor.y)%pitch===0);
   if(rims.length!==1)continue;
   const floor=rows[y][x],wall=rows[0][0];
   if(floor===wall||floor===actor.ink)continue;
   const m=scene(rows,x,y,pitch),pads=[],doors=[];
   m.targets.push(key(...center(rims[0])));
   scan(m,n,(a,pixels)=>{
    if(a.key===m.origin||m.targets.includes(a.key))return true;
    if(pixels.includes(wall))return false;
    const ink=rows[a.y][a.x],mass=count(pixels,ink);
    if(ink===floor||mass<=n)return true;
    if(ink===actor.ink)return false;
    (mass>n*n*.7?doors:pads).push({...a,ink,solid:mass===n*n});
    return true;
   });
   if(!doors.length||pads.length<doors.length||pads.length>5)continue;
   // Follow connected markings, including thin lines. Multiple pairs
   // can share a colour and must still be bound independently.
   for(const pad of pads){
     const q=[pad],seen=new Set([pad.key]);
     for(const p of q)for(let d=1;d<=4;d++){
       const i=p.x+dirs[d][0],j=p.y+dirs[d][1],k=key(i,j);
       if(rows[j]?.[i]===pad.ink&&!seen.has(k)){seen.add(k);q.push({x:i,y:j})}
     }
     const linked=doors.filter(a=>seen.has(a.key));
     if(linked.length!==1)continue;
     m.actions.set(linked[0].key,{requires:pad.key});
     m.actions.set(pad.key,linked[0].solid?{touch:true,receiver:linked[0].key}:
        {operate:true,restore:true,receiver:linked[0].key});
   }
   if(m.actions.size!==2*doors.length)continue;
   // A wired pair of empty frames can connect two otherwise isolated
   // components. Require an actual pad of the same pigment as both rims.
   for(const pad of pads.filter(a=>!m.actions.has(a.key))){
    const ends=[...m.nodes.values()].filter(a=>{
     if(rows[a.y][a.x]!==floor||a.x<=pitch/2||a.y<=pitch/2) return false;
     const ring=square(rows,a.x,a.y,n+2);
     return ring.length===(n+2)**2&&count(ring,pad.ink)===4*(n+1)&&count(ring,floor)===n*n;
    });
    if(ends.length!==2)continue;
    for(const [i,t] of ends.entries())m.actions.set(t.key,{requires:pad.key,exit:ends[1-i].key});
    m.actions.set(pad.key,{operate:true,restore:true});
   }
   options.push({...m,kind:'delegate',actor});
 }
 return options;
}
export function readIntentions(rows){
 const shapes=parts(rows);
 return [...islands(rows,shapes),...wiring(rows,shapes)];
}
const make=(p,cmd,to,goal)=>({cmd,from:p,to,goal});
// A state is a position AND a set of discharged preconditions. Proposals
// compete on predicted feasibility, ambiguity and total interaction cost.
export function simulate(m,start,done,goal,mode,budget,blocked=new Set()){
 const queue=[{p:start,held:new Set(done),plan:[]}],seen=new Set();
 const all=[...m.actions].filter(([,v])=>v.operate).map(([p])=>p);
 while(queue.length){
  const {p,held,plan}=queue.shift();
  const signature=p+'|'+[...held].sort().join('/');
  if(seen.has(signature))continue;
  if(seen.size>14000)return;
  seen.add(signature);
  if(p===goal&&(mode!=='complete'||all.every(k=>held.has(k))))return plan;
  if(plan.length>=budget)continue;
  const op=m.actions.get(p);
  if(mode!=='direct'&&op?.operate&&!held.has(p)){
    const next=op.restore?m.origin:p;
    queue.push({p:next,held:new Set([...held,p]),plan:[...plan,make(p,5,next,p)]});
  }
  const nearest=pos=>Math.min(Infinity,...all.filter(t=>!held.has(t)).map(t=>{
    const a=m.nodes.get(pos),b=m.nodes.get(t);
    return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  }));
  const directions=[3,4,1,2].filter(d=>m.nodes.has(adjacent(m.nodes.get(p),d,m.pitch)));
  if(mode==='complete')directions.sort((a,b)=>nearest(adjacent(m.nodes.get(p),a,m.pitch))-nearest(adjacent(m.nodes.get(p),b,m.pitch)));
  for(const cmd of directions){
   const next=adjacent(m.nodes.get(p),cmd,m.pitch),req=m.actions.get(next)?.requires;
   if(!m.nodes.has(next)||blocked.has(p+'>'+next))continue;
   if(mode!=='direct'&&req&&!held.has(req))continue;
   const landing=m.actions.get(next)?.exit??next;
   const reached=m.actions.get(landing)?.touch?new Set([...held,landing]):held;
   queue.push({p:landing,held:reached,plan:[...plan,{...make(p,cmd,landing,goal),via:next}]});
  }
 }
}
export function alternatives(m,start,done,budget,blocked){
 const choices=[];
 for(const target of m.targets)for(const mode of ['direct','unlock','complete']){
  const plan=simulate(m,start,done,target,mode,budget,blocked);
  if(!plan?.length)continue;
  const unresolved=new Set();
  const held=new Set(done);
  for(const a of plan){
   if(a.cmd===5)held.add(a.from);
   if(m.actions.get(a.to)?.touch)held.add(a.to);
   const role=m.actions.get(a.to),req=role?.requires;
   if(role?.unknownLock!=null&&role.unknownLock!==m.carried)unresolved.add(a.to);
   if(req&&!held.has(req))unresolved.add(req);
  }
  const missing=[...m.actions].filter(([p,v])=>v.operate&&!held.has(p)).length;
  // A visible dependency carries more information than proximity.
  // A spare activator is a possible prerequisite, not a proven one.
  const risk=unresolved.size*2+Number(m.kind==='prepare')*missing;
  choices.push({mode,target,plan,risk});
 }
 return choices.sort((a,b)=>a.risk-b.risk||a.plan.length-b.plan.length);
}
export class Strategy {
 detours(m,budget){return detours(m,budget)}
 boundary(){this.model=undefined;this.done=false}
 propose(b){
   if(this.done||b.left<1||![1,2,3,4,5].every(d=>available(b,d)))return;
   if(!this.model){
     const models=readIntentions(b.rows);
     if(models.length!==1){this.done=true;return}
     const m=models[0];
     this.model={...m,carried:this.lastItem,p:m.origin,done:new Set(),blocked:new Set(),tried:new Set(),delay:new Map(),retested:new Set(),elapsed:0};
   }
   const m=this.model;
   if(m.ref&&m.ref!==b.o.observation_ref){this.done=true;return}
   const choices=alternatives(m,m.p,m.done,b.left,m.blocked);
   const best=choices.find(c=>(!this.directOnly||c.mode==='direct')&&!m.tried.has(c.target));
   if(!best){this.done=true;return}
   const action=best.plan[0],operate=action.cmd===5;
   const record={kind:m.kind,mode:best.mode,target:best.target,
      prior:m.carried!=null&&[...m.actions].some(([,role])=>role.unknownLock===m.carried),
      candidates:choices.map(c=>[c.mode,c.target,c.plan.length,c.risk]),
      next:action.to,at:m.p,via:action.via,subgoals:best.plan.flatMap((a,i)=>
        a.cmd===5||a.via&&a.via!==a.to||m.actions.get(a.to)?.touch?[[i+1,a.cmd===5?'operate':a.via!==a.to?'jump':'touch',a.to]]:[]),forecast:best.plan.map(a=>a.cmd),activated:[...m.done],
      terminal:best.plan.length===1};
   return {command:{action_ref:'ACTION'+action.cmd,data:{}},cost:best.plan.length,
    support:15,rule:'strategy-'+m.kind,operations:['C01','S03','R03'],
    induction:{strategy:record},test:next=>{
     m.ref=next.o.observation_ref;m.elapsed++;
     const actor=parts(next.rows).filter(s=>s.ink===m.actor.ink&&s.w===m.actor.w&&s.h===m.actor.h&&s.size===m.actor.size);
     const located=actor.map(a=>key(...center(a))).filter(k=>m.nodes.has(k));
     if(located.length!==1){this.done=true;return false}
     const at=located[0];
     if(record.terminal){m.tried.add(best.target)}
     if(at!==action.to){
       // A prepared actor may still be on its way. Distinguish entering
       // an inactive station from failing to enter the tile itself.
       const required=m.actions.get(action.via)?.requires;
       if(action.via&&action.via!==action.to&&at===action.via&&required&&
          m.elapsed<=(m.delay.get(required)??0)&&!m.retested.has(at)){
         m.retested.add(at);m.p=at;return false;
       }
       if(at===action.from&&!operate)m.blocked.add(action.from+'>'+action.to);
       else this.done=true;
       m.p=at;return false;
     }
     if(operate){
       if(b.o.frame_hash===next.o.frame_hash){this.done=true;return false}
       m.done.add(action.from);
       if(m.actions.get(action.from)?.restore){m.delay.set(action.from,m.elapsed-1);m.elapsed=0}
       const ink=m.actions.get(action.from)?.ink;
       if(ink!=null)this.lastItem=ink;
     }
     if(m.actions.get(at)?.touch)m.done.add(at);
     m.p=at;return !record.terminal;
    }};
 }
}

// Minimise exposure to unobserved edges and changes of direction.
// A failed edge is evidence about the approach, not the whole target.
// Replan after every observation, even after an apparent restart.
export function detours(m,budget){
 const start=m.current;
 const queue=[{p:start,path:[],turns:0,d:m.lastDirection}];
 const seen=new Map(),plans=[];
 const distance=a=>(Math.abs(a.x-m.target.x)+Math.abs(a.y-m.target.y))/m.pitch;
 const limit=Math.min(budget,distance(start)+6);
 let shortest=limit;
 for(const {p,path,turns,d} of queue){
  if(path.length+distance(p)>shortest||seen.size>3500)continue;
  if(distance(p)===0){
    shortest=path.length;
    plans.push({path,turns});continue;
  }
  const k=[p.x,p.y,d].join();
  const score=path.length*(limit+1)+turns;
  if((seen.get(k)??Infinity)<=score)continue;
  seen.set(k,score);
  for(let cmd=1;cmd<=4;cmd++){
    if(m.forbidden.has([p.x,p.y,cmd].join()))continue;
    const next={x:p.x+dirs[cmd][0]*m.pitch,y:p.y+dirs[cmd][1]*m.pitch};
    if(next.x<0||next.y<0||next.x+m.start.w>m.width||next.y+m.start.h>m.height)continue;
    queue.push({p:next,path:[...path,cmd],turns:turns+Number(!!d&&cmd!==d),d:cmd});
  }
 }
 const alignment=t=>{
   const d=t.path[0];
   if(!d)return 0;
   return dirs[d][0]*(m.current.x-m.start.x)+dirs[d][1]*(m.current.y-m.start.y);
 };
 return plans.sort((a,b)=>a.path.length-b.path.length||a.turns-b.turns||
  (m.forbidden.size?alignment(b)-alignment(a):0));
}
