// Execute relative relations on an inferred surface. Agents, passive
// carriers, changing supports and contact conditions share the same
// occupancy tests. No input from the environment other than the image
// and its public command vocabulary is used here.
import {applies} from './cohorts.mjs';
import {subjectValue} from './condition-pairs.mjs';
import {meets} from './participant-motion.mjs';
import {follow,contact,closed as stop} from './directed-access.mjs';

const groups=['agents','crates','mirrors','threats'];
const reverse=[0,2,1,4,3];
export const holdsMaterial=(s,i)=>s.threats.includes(i)||s.crates.includes(i)||s.mirrors.includes(i);
const occupied=(s,i)=>s.agents.includes(i)||holdsMaterial(s,i);
export const held=(s,cond)=>cond.plates.reduce((n,p)=>{
  const present=cond.participants?cond.participants.some(k=>s[k]?.includes(p)):occupied(s,p);
  return n+Number(present||s.covered?.includes(p)||false);
},0);
function holds(s,cond){
  const k=cond.plates.length;
  if(!cond.pair)return applies(cond.op,held(s,cond),k);
  const {subject,groups}=cond.pair,frame={};
  for(const [i,role]of subject.roles.entries())
    frame[role]=held(s,{plates:cond.plates,participants:groups[i]});
  return applies(cond.op,subjectValue(subject,frame,k),k);
}
// Only the newly uncovered barriers are calibrated on the later image.
// Keep earlier conditions intact when reconstructing the failed prediction.
export function retrospective(g,before,d,rule,after,added){
  if(!added.length||!rule||!(d>0&&d<=4))return;
  const calibrated=new Set(added);
  const conditions=g.conditions.map(c=>({...c,linked:c.linked.map(t=>
    calibrated.has(t.i)?{...t,reversed:t.open!==holds(after,c)}:t)}));
  const barrier=g.barrier.slice();
  for(const c of conditions)for(const t of c.linked)if(calibrated.has(t.i)){
    t.condition=c;barrier[t.i]=t;
  }
  const rules=[];rules[before.turn]=rule;
  const revised=transition({...g,conditions,barrier},before,d,rules)??before;
  return identify(revised)===identify(after);
}
export function configure(g,s,relation){
  for(const [i,c] of g.conditions.entries()){
    // A global law is the simplest explanation. Evidence may localise
    // an exception to one condition without invalidating its peers.
    const local=relation.conditions?.[i];
    c.op=local?.op??relation.op;
    if(local?.participants)c.participants=local.participants.slice();
    else delete c.participants;
    if(local?.pair)c.pair=local.pair;
    else if(c.pair)delete c.pair;
    for(const t of c.linked)t.reversed=t.open!==holds(s,c);
  }
  g.relation=relation;
}
export function visibleCondition(g,state,map,t){
  if(occupied(state,t.i)||t.submerged&&state.bridges.includes(t.i))return;
  const v=map.cells[t.i];
  if(!v||v.flat||v.center==null)return;
  return t.submerged?v.ends.every(b=>b===g.signal):v.center===g.floor||!!t.layered&&v.center===t.key;
}
export function compare(g,before,{map,state},connections){
  for(const c of g.conditions){
    const a=held(before,c),b=held(state,c);
    if(a===b)continue;
    for(const t of c.linked){
      if(occupied(state,t.i)||t.submerged&&state.bridges.includes(t.i)){
        if(t.submerged)t.open=!closed(state,t);
        continue;
      }
      const open=visibleCondition(g,state,map,t);
      if(open==null)continue;
      const v=map.cells[t.i];
      if(!t.dir&&open&&!t.submerged){
        const gap=v.ends.findIndex(b=>b!==t.key);
        if(gap>=0&&v.ends.filter(b=>b===t.key).length===v.ends.length-1)
          t.dir=gap%2?gap:gap+2;
      }
      connections.see(c.plates.length,a,b,open!==t.open);
      t.open=open;
    }
  }
}
export const closed=(s,gate)=>gate.condition?holds(s,gate.condition)===gate.reversed:!gate.open;
export const wins=(g,s)=>g.outcomes?g.outcomes.some(goal=>meets({places:goal.participants.flatMap(k=>s[k]),mode:s.turn},goal)):
  s.agents.every(i=>g.sites.includes(i));
export const identify=s=>String.fromCharCode(s.turn,...s.agents,-1,...s.crates,-1,
  ...s.mirrors,-1,...s.threats,-1,...s.bridges,-1,...(s.covered??[]));
export const copy=s=>({turn:s.turn,agents:s.agents.slice(),crates:s.crates.slice(),mirrors:s.mirrors.slice(),
  threats:s.threats.slice(),bridges:s.bridges.slice(),...s.covered&&{covered:s.covered.slice()}});
function order(s){
  if(s.crates.length>1)s.crates.sort((a,b)=>a-b);
  if(s.bridges.length>1)s.bridges.sort((a,b)=>a-b);
  if(s.threats.length>1)s.threats.sort((a,b)=>a-b);
  return s;
}
export function indexWorld(g){
  const barrier=new Array(g.count);
  for(const t of g.gates)barrier[t.i]=t;
  for(const c of g.conditions)for(const t of c.linked)t.condition=c;
  g.barrier=barrier;
  g.delta=[0,-g.w,g.w,-1,1];
  g.axis=[[],[0,-1],[0,1],[-1,0],[1,0]];
  configure(g,g.base,{op:'constant',sources:0,hits:0});
  order(g.base);
  return g;
}
const pit=(g,s,t)=>(g.water[t]||g.barrier[t]?.submerged&&closed(s,g.barrier[t]))&&!s.bridges.includes(t);
const blocked=(g,s,t)=>t<0||g.wall[t]||g.barrier[t]&&!g.barrier[t].submerged&&closed(s,g.barrier[t]);
const actor=(g,s,t)=>!blocked(g,s,t)&&!pit(g,s,t);
function place(g,s,k,j,t){
  if(t<0||g.wall[t]||s[k][j]===t)return false;
  if(pit(g,s,t)){
    if(k==='agents'||k==='mirrors')return false;
    s[k].splice(j,1);
    if(k==='crates')s.bridges.push(t);
  }else s[k][j]=t;
  return true;
}

function push(g,before,s,p,d,force=false,depth=0){
  if(depth>g.count)return false;
  const k=groups.find(k=>s[k].includes(p));
  if(!k)return true;
  if(!force&&depth)return false;
  const t=g.step[d][p];
  if(blocked(g,before,t))return false;
  if(occupied(s,t)&&!push(g,before,s,t,d,force,depth+1))return false;
  return place(g,s,k,s[k].indexOf(p),t);
}
function settle(g,before,s,watch){
  // A restored barrier can displace a body. A speculative direction
  // comes from the open side of the marking and can be disproved.
  const events=g.conditions.filter(c=>c.linked.length&&holds(before,c)!==holds(s,c));
  const seen=new Set(events);
  for(const c of events){
    for(const gate of c.linked){
      if(!closed(s,gate)){
        if(s.covered?.includes(gate.i))s.covered=s.covered.filter(i=>i!==gate.i);
        continue;
      }
      if(!occupied(s,gate.i))continue;
      if(gate.submerged){
        if(s.bridges.includes(gate.i))continue;
        const k=groups.find(x=>s[x].includes(gate.i));
        if(k==='agents'||k==='mirrors'){
          if(watch&&k==='agents')watch.risk='submerged';
          return;
        }
        s[k].splice(s[k].indexOf(gate.i),1);
        if(k==='crates')s.bridges.push(gate.i);
        continue;
      }
      // A shutter over an input can maintain its own contact after
      // displacing the body that originally closed the circuit.
      if(gate.layered)(s.covered??=[]).push(gate.i);
      const exposed=watch&&s.agents.includes(gate.i);
      // When two consecutive barriers move in opposition under the
      // same control, the far one can open in the very transaction
      // displacing the occupant of the near one.
      const to=gate.dir&&g.barrier[g.step[gate.dir][gate.i]];
      const together=!g.noOpposition&&to&&to.condition===c&&to.reversed!==gate.reversed&&!closed(s,to);
      if(!gate.dir||!push(g,together?s:before,s,gate.i,gate.dir,true)){
        if(exposed&&gate.dir)watch.risk='displacement';
        return;
      }
      for(const v of g.conditions)if(!seen.has(v)&&v.linked.length&&holds(before,v)!==holds(s,v)){
        events.push(v);seen.add(v);
      }
    }
  }
  // Safety must hold also in the intermediate state. The order of a
  // collision, an adjacent contact and a potential award is uncertain.
  if(s.threats.length&&s.agents.some(p=>g.step.some(a=>s.threats.includes(a[p])))){
    if(watch)watch.risk='contact';
    return;
  }
  if(s.threats.length>=2){
    const contacts=s.threats.filter(p=>g.step.slice(1).some(v=>s.threats.includes(v[p])));
    if(contacts.length)s.threats=s.threats.filter(i=>!contacts.includes(i));
  }
  return order(s);
}

function turn(g,s,t,d){
  const a=s.mirrors.indexOf(t);
  if(a<0)return;
  const {incline,directions}=g.reflectors[a];
  if(!g.twoSided&&directions&&!directions.includes(reverse[d]))return -1;
  const [x,y]=g.axis[d];
  return g.axis.findIndex(([u,v])=>u===incline*y&&v===incline*x);
}
export function ray(g,s,p,d,limit=Infinity){
  return follow(p,d,Math.min(limit,g.count),(i,k)=>g.step[k][i],(site,dir)=>{
    if(site<0||g.wall[site])return stop;
    if(s.agents.includes(site))return site===s.agents[s.turn]?stop:contact;
    if(s.crates.includes(site)||s.threats.includes(site))return contact;
    const reflection=turn(g,s,site,dir);
    if(reflection===-1)return stop;
    if(reflection)return reflection;
    if(!g.barrier[site]?.submerged&&blocked(g,s,site))return stop;
  });
}

function shift(g,s,d,op){
  const index=s.turn,i=s.agents[index],j=g.step[d][i];
  if(op.permute){
    const t=ray(g,s,i,d,op.range);
    if(t!=null){
      const k=s.agents.includes(t)?'agents':s.crates.includes(t)?'crates':'threats';
      const z=copy(s);
      z[k][z[k].indexOf(t)]=i;
      z.agents[index]=t;
      return z;
    }
  }
  if(!actor(g,s,j))return;
  const z=copy(s);
  if(op.translation){
    const other=g.step[op.from[0]>0?d:reverse[d]][i];
    if(other===j){
      if(occupied(s,j)&&!push(g,s,z,j,d,op.chain!==false))return;
    }else if(other>=0&&occupied(s,other)){
      if(occupied(s,j))return;
      z.agents[index]=j;
      if(!push(g,s,z,other,d))return;
      return z;
    }
  }
  if(occupied(z,j))return;
  z.agents[index]=j;
  return z;
}


// A pole can advertise its reach by a moving contour. Lift the
// observed unit translation to each position in the indicated area.
// The leading objects resolve first so an occupied site may clear.
function spread(g,s,d,radius,diamond,watch,ignore){
  const u=s.agents[s.turn],x=u%g.w,y=(u/g.w)|0;
  if(g.wall[g.step[d][u]])return;
  const [a,b]=g.axis[d],queue=[];
  for(const k of ['agents','crates','threats','bridges']){
    for(const [j,i] of s[k].entries()){
      if(k===ignore&&i!==u)continue;
      const h=i%g.w-x,v=((i/g.w)|0)-y;
      const distance=diamond?Math.abs(h)+Math.abs(v):Math.max(Math.abs(h),Math.abs(v));
      if(distance>radius)continue;
      queue.push({k,i,r:h*a+v*b});
    }
  }
  const next=copy(s);
  let moved=false;
  for(const {k,i} of queue.sort((a,b)=>b.r-a.r)){
    const t=g.step[d][i];
    if(blocked(g,s,t)||occupied(next,t))continue;
    if(k==='agents'&&pit(g,next,t)){
      if(watch)watch.risk='drop';
      return;
    }
    if(k==='bridges'){
      if(!pit(g,next,t)||occupied(next,i))continue;
      next.bridges[next.bridges.indexOf(i)]=t;
      moved=true;
      continue;
    }
    if(place(g,next,k,next[k].indexOf(i),t))moved=true;
  }
  if(moved&&next.agents[s.turn]!==u)return next;
}

// A visible diagonal splits space into two oriented half planes.
// Generate an image by equal distance along the two open axes.
export function images(g,s,observe=false){
  const pairs=[];
  for(const [j,i] of s.mirrors.entries()){
    const {directions}=g.reflectors[j];
    if(!directions)continue;
    const coupled=g.simultaneous&&!observe;
    for(const [j,d] of directions.entries()){
      const e=directions[1-j];
      let p=i,q=i,clipped=false;
      for(let n=1;n<=Math.max(g.w,g.h);n++){
        p=g.step[d][p];q=q<0?-1:g.step[e][q];
        if(!g.barrier[p]?.submerged&&blocked(g,s,p))break;
        if(!g.barrier[q]?.submerged&&blocked(g,s,q)||coupled&&s.mirrors.includes(q)){
          if(!coupled)break;
          clipped=true;
        }
        if(!occupied(s,p))continue;
        // When the images are coupled a single obstructed landing
        // contradicts the joint proposal, including other reflectors.
        if(coupled&&!s.mirrors.includes(p)&&(clipped||occupied(s,q)))return [];
        if(!blocked(g,s,q)&&!s.mirrors.includes(p))pairs.push({i,from:p,to:q,radius:n});
        break;
      }
    }
  }
  if(s.agents.length>1&&!observe&&!g.simultaneous){
    // Project the closest intercept first. Until the contrary has
    // been observed, a nearer object may occlude the more distant one.
    return pairs.filter(pair=>!pairs.some(q=>q.i===pair.i&&q.radius<pair.radius));
  }
  return pairs;
}
// A failed symmetry proposal is evidence against projecting the same
// configuration again. A change in the participating objects reopens
// the question, even if the support has remained fixed.
function signature(s,pairs){
  return pairs.map(({from,to,i})=>[i,from,to,groups.findIndex(k=>s[k].includes(from))].join('/')).join('|');
}
export function challenge(g,s,n,source=g){
  const pairs=images(source,s);
  if(pairs.length&&identify(s)===identify(n)){
    // Another source can have an obstructed image. If a joint update
    // predicts exactly this refusal, revise the synchronization model
    // rather than vetoing a locally valid pair in every future context.
    if(!g.noJointRefusal&&!g.simultaneous&&s.mirrors.length>1&&
       !images({...source,simultaneous:true},s).length){
      g.simultaneous=true;
      g.jointRefusal={proposed:pairs.length,blocked:true};
      return;
    }
    (g.disproved??=new Set()).add(signature(s,pairs));
  }
  if(s.agents.length<2)return;
  const moved=images(source,s,true).filter(t=>!occupied(n,t.from)&&
    (occupied(n,t.to)||n.bridges.includes(t.to)&&!s.bridges.includes(t.to)));
  if(moved.some(p=>moved.some(q=>p.i===q.i&&p.radius<q.radius)))g.simultaneous=true;
}
function exchange(g,s,watch){
  let changed=false;
  const z=copy(s);
  const proposals=images(g,s);
  if(g.disproved?.has(signature(s,proposals)))return;
  if(!g.allowOverlap&&proposals.some((a,i)=>proposals.some((b,j)=>j<i&&(a.from===b.from||a.to===b.to))))return;
  const assigned=new Set();
  for(const {from,to} of proposals){
    if(assigned.has(from)||assigned.has(to))continue;
    const k=groups.find(k=>s[k].includes(from)),j=z[k].indexOf(from);
    if(j<0)continue;
    if(occupied(z,to)){
      if(!proposals.some(t=>t.from===to&&t.to===from)){
        if(g.simultaneous)return;
        continue;
      }
      const b=groups.find(k=>s[k].includes(to));
      z[b][z[b].indexOf(to)]=from;
    }
    if(k==='agents'&&s.agents.length>1&&pit(g,s,to)){
      if(watch)watch.risk='landing';
      return;
    }
    if(place(g,z,k,j,to)){
      assigned.add(from);assigned.add(to);changed=true;
    }
  }
  if(changed)return z;
}

// An excluded edge can mean either an unavailable move or a safety
// veto. Preserve the distinction for an inquiring observer.
export function transition(g,s,d,rules,watch){
  if(d<0){
    const k=-d-1;
    if(s.turn===k||k>=s.agents.length)return;
    return {...s,turn:k};
  }
  const op=rules[s.turn];
  if(!op||d>5)return;
  const next=d===5?exchange(g,s,watch):op.area?spread(g,s,d,op.area,op.diamond,watch,op.ignore):shift(g,s,d,op);
  if(!next)return;
  return settle(g,s,next,watch);
}
