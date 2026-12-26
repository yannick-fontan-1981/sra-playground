// Execute relative relations on an inferred surface. Agents, passive
// carriers, changing supports and contact conditions share the same
// occupancy tests. No input from the environment other than the image
// and its public command vocabulary is used here.
import {applies} from './cohorts.mjs';

const groups=['agents','crates','mirrors','threats'];
const reverse=[0,2,1,4,3];
const occupied=(s,i)=>s.crates.includes(i)||s.agents.includes(i)||s.threats.includes(i)||s.mirrors.includes(i);
const held=(s,cond)=>cond.plates.reduce((n,p)=>n+Number(occupied(s,p)),0);
const holds=(s,cond)=>applies(cond.op,held(s,cond),cond.plates.length);
export function configure(g,s,relation){
  for(const c of g.conditions){
    c.op=relation.op;
    for(const t of c.linked)t.reversed=t.open!==holds(s,c);
  }
  g.relation=relation;
}
export function compare(g,before,{map,state},connections){
  for(const c of g.conditions){
    const a=held(before,c),b=held(state,c);
    if(a===b)continue;
    for(const t of c.linked){
      if(occupied(state,t.i))continue;
      const v=map.cells[t.i];
      if(!v||v.flat||v.center==null)continue;
      const open=v.center===g.floor;
      connections.see(c.plates.length,a,b,open!==t.open);
      t.open=open;
    }
  }
}
export const closed=(s,gate)=>gate.condition?holds(s,gate.condition)===gate.reversed:!gate.open;
export const wins=(g,s)=>s.agents.every(i=>g.sites.includes(i));
export const identify=s=>String.fromCharCode(s.turn,...s.agents,-1,...s.crates,-1,
  ...s.mirrors,-1,...s.threats,-1,...s.bridges);
export const copy=s=>({turn:s.turn,agents:s.agents.slice(),crates:s.crates.slice(),mirrors:s.mirrors.slice(),
  threats:s.threats.slice(),bridges:s.bridges.slice()});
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
const pit=(g,s,t)=>g.water[t]&&!s.bridges.includes(t);
const blocked=(g,s,t)=>t<0||g.wall[t]||g.barrier[t]&&closed(s,g.barrier[t]);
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
  if(!force&&k==='agents')return false;
  const t=g.step[d][p];
  if(blocked(g,before,t))return false;
  if(occupied(s,t)&&!push(g,before,s,t,d,force,depth+1))return false;
  return place(g,s,k,s[k].indexOf(p),t);
}
function settle(g,before,s){
  // A restored barrier can displace a body. A speculative direction
  // comes from the open side of the marking and can be disproved.
  const events=g.conditions.filter(c=>c.linked.length&&holds(before,c)!==holds(s,c));
  const seen=new Set(events);
  for(const c of events){
    for(const gate of c.linked){
      if(!closed(s,gate)||!occupied(s,gate.i))continue;
      if(!gate.dir||!push(g,before,s,gate.i,gate.dir,true))return;
      for(const v of g.conditions)if(!seen.has(v)&&v.linked.length&&holds(before,v)!==holds(s,v)){
        events.push(v);seen.add(v);
      }
    }
  }
  // Preserve one unit of clearance around unclassified obstacles.
  if(s.threats.length&&s.agents.some(p=>g.step.some(a=>s.threats.includes(a[p]))))return;
  return order(s);
}

function turn(g,s,t,d){
  const a=s.mirrors.indexOf(t);
  if(a<0)return;
  const incline=g.reflectors[a].incline;
  const [x,y]=g.axis[d];
  return g.axis.findIndex(([u,v])=>u===incline*y&&v===incline*x);
}
export function ray(g,s,p,d,limit=Infinity){
  for(let r=1;r<=Math.min(limit,g.count);r++){
    p=g.step[d][p];
    if(p<0||g.wall[p]||s.agents.includes(p))return;
    if(s.crates.includes(p)||s.threats.includes(p))return p;
    const reflection=turn(g,s,p,d);
    if(reflection)d=reflection;
    else if(blocked(g,s,p))return;
  }
}

function shift(g,s,d,op){
  const index=s.turn,i=s.agents[index],j=g.step[d][i];
  if(op.permute){
    const t=ray(g,s,i,d,op.range);
    if(t!=null){
      const k=s.crates.includes(t)?'crates':'threats';
      const z=copy(s);
      z[k][z[k].indexOf(t)]=i;
      z.agents[index]=t;
      return z;
    }
  }
  if(!actor(g,s,j)||s.agents.includes(j))return;
  const z=copy(s);
  if(op.translation){
    const other=g.step[op.from[0]>0?d:reverse[d]][i];
    if(other===j){
      if(occupied(s,j)&&!push(g,s,z,j,d))return;
    }else if(other>=0&&!s.agents.includes(other)&&occupied(s,other)){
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

export function transition(g,s,d,rules){
  if(d<0){
    const k=-d-1;
    if(s.turn===k||k>=s.agents.length)return;
    return {...s,turn:k};
  }
  const op=rules[s.turn];
  if(!op||d>4)return;
  const next=shift(g,s,d,op);
  if(!next)return;
  return settle(g,s,next);
}
