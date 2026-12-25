import {directions} from './law-program.mjs';
import {sorted} from './terrain-panel.mjs';
import {platform} from './rail-coupling.mjs';

export function support(m,s){
  const walk=new Set(m.base);
  let codes=m.codes;
  for(const [i,k]of m.controllers.entries()){
    for(const p of k.affected)walk.delete(p);
    for(const p of k.states[s.phases[i]])walk.add(p);
    if(k.codes)codes=k.codes[s.phases[i]];
  }
  const bridge=m.rail?platform(m,s.cargo,s.turned):new Set();
  for(const p of bridge)walk.add(p);
  return {walk,codes,bridge};
}
const phases=(m,s,i)=>s.phases.with(i,(s.phases[i]+1)%m.controllers[i].states.length);
export function transit(codes,p){
  const code=codes.get(p);
  if(code==null)return p;
  const partners=[...codes].filter(([q,c])=>q!==p&&c===code);
  return partners.length===1?partners[0][0]:p;
}
export function command(m,s,a,profile=support(m,s)){
  if(a.kind==='walk'){
    const [dx,dy]=directions[a.d],q=s.p+dx+dy*m.w;
    if((dx&&Math.floor(q/m.w)!==Math.floor(s.p/m.w))||!profile.walk.has(q))return s;
    return {...s,p:q};
  }
  if(a.kind==='phase')return {...s,phases:phases(m,s,a.i)};
  if(a.kind==='portal')return {...s,p:transit(profile.codes,s.p),
    turned:m.rail?.cargo.hinged?!s.turned:s.turned};
  if(a.kind==='latch')return !s.grip&&s.arm===s.cargo?{...s,grip:true}:s;
  if(a.kind==='arm'){
    const {nodes,pad}=m.rail;
    const pass=pad[a.d].stations;
    if(pass&&!pass.includes(s.p))return s;
    const arm=nodes[s.arm].next[a.d];
    return arm==null?s:{...s,arm,cargo:s.grip?arm:s.cargo};
  }
  return s;
}
export function forecast(m,s,op){
  const view=support(m,s),t=command(m,s,op,view),z=support(m,t);
  const fell=!z.walk.has(t.p),next=fell?s:t;
  return {s:next,view:fell?view:z,fell,credit:next.p===m.target,
    lost:sorted([...view.walk].filter(p=>!z.walk.has(p))),
    gained:sorted([...z.walk].filter(p=>!view.walk.has(p)))};
}

const stamp=s=>[s.phases.join('.'),s.arm,+s.grip,s.cargo,+s.turned].join('/');
const order=[1,2,3,4];
const walks=order.map(d=>({kind:'walk',d}));
const portal={kind:'portal'},latch={kind:'latch'};
// Compile each configuration once. The actor can travel on its support
// graph. A command is an edge to a second graph only on the surviving
// intersection (or through a verified nonlocal endpoint).
export function itinerary(m,limit,cap=500000){
  const cache=new Map(),span=m.w*m.h;
  const transitions=m.controllers.map((k,i)=>({kind:'phase',i,id:k.key.id}));
  if(m.rail&&m.latch)transitions.push(latch,...order.map(d=>({kind:'arm',d})));
  function profile(s){
    const id=stamp(s);
    if(!cache.has(id))cache.set(id,{...support(m,s),s,index:cache.size});
    return cache.get(id);
  }
  function outgoing(k){
    if(k.edges)return k.edges;
    const edges=[];
    for(const a of transitions){
      const {s}=k;
      const pass=a.kind==='arm'&&m.rail.pad[a.d].stations;
      const b=pass?{...s,p:pass[0]}:s;
      const t=command(m,b,a,k);
      if(t!==b)edges.push({profile:profile(t),a,pass});
    }
    if(m.transit){
      const p=m.rail?.cargo.hinged?profile({...k.s,turned:!k.s.turned}):k;
      if(p!==k||k.codes.size)edges.push({profile:p,a:portal});
    }
    return k.edges=edges;
  }
  const start=profile(m.s);
  const pending=[{k:start,p:m.s.p,n:0}],known=new Set([start.index*span+m.s.p]);
  let preferred;
  function finish(node,why){
    const actions=[],end=node.p;
    for(;node.prev;node=node.prev)actions.push(node.op);
    return {actions:actions.reverse(),end,why,visited:pending.length,configurations:cache.size};
  }
  function offer(prev,k,p,op){
    if(!k.walk.has(p))return;
    const key=k.index*span+p;
    if(known.has(key))return;
    if(!prev.prev&&m.rejected?.has(stamp(m.s)+':'+m.s.p+':'+JSON.stringify(op)))return;
    known.add(key);
    pending.push({prev,k,p,op,n:prev.n+1});
  }
  for(const node of pending){
    const {k,p,n}=node;
    if(p===m.target)return finish(node,'contact');
    if(n&&!preferred&&m.unclaimed.has(p))preferred=node;
    if(pending.length>cap)break;
    if(n>=limit)continue;
    for(const a of walks){
      const [x,y]=directions[a.d],q=p+x+y*m.w;
      if(x&&Math.floor(q/m.w)!==Math.floor(p/m.w))continue;
      offer(node,k,q,a);
    }
    for(const edge of outgoing(k)){
      if(edge.pass&&!edge.pass.includes(p))continue;
      const q=edge.a===portal?transit(k.codes,p):p;
      offer(node,edge.profile,q,edge.a);
    }
  }
  if(preferred)return finish(preferred,'obtain-control');
}
export const rejected=(s,op)=>stamp(s)+':'+s.p+':'+JSON.stringify(op);
