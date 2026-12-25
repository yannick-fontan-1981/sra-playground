import {shiftCarrier,transport} from './transport.mjs';

// Only the end facing the exposed rail reaches the pointer. Search the
// preimages of a command. Do not attribute an interior click to a body.
export function* exposed(m,s){
  for(const [i,t] of m.carriers.entries()){
    for(let q=t.lo;q<=t.hi;q+=m.s){
      const p=shiftCarrier(m,s,i,q);
      if(p)yield {i,q,p};
    }
  }
}
export function commanded(m,s,point,x,y){
  const r=(m.s-1)/2;
  let best,distance=Infinity,tie=false;
  for(const a of exposed(m,s)){
    const [u,v]=point(a.p);
    if(Math.abs(x-u)>r||Math.abs(y-v)>r)continue;
    const d=Math.abs(a.q-s.x[a.i]);
    if(d===distance)tie=true;
    if(d<distance){best=a;distance=d;tie=false}
  }
  return tie?null:best;
}

// All services in a wave refer to one snapshot. If several choices
// compete for one endpoint, the visual order is not a priority rule.
export function allocations(acts,limit=128){
  const sets=[],occupied=new Set(),chosen=[];
  let cost=0;
  // Maximal by inclusion. Requiring maximum cardinality would silently
  // discard a legal first choice that prevents two later services.
  function visit(i){
    if(++cost>limit*limit||sets.length>limit)return;
    if(i===acts.length){
      if(acts.every(t=>occupied.has(t.a)||occupied.has(t.b)))sets.push(chosen.slice());
      return;
    }
    const t=acts[i];
    if(occupied.has(t.a)||occupied.has(t.b)){visit(i+1);return}
    occupied.add(t.a);occupied.add(t.b);chosen.push(t);
    visit(i+1);
    occupied.delete(t.a);occupied.delete(t.b);chosen.pop();
    // A forced service cannot be omitted in a maximal allocation.
    if(acts.slice(i+1).some(u=>u.a===t.a||u.b===t.b))visit(i+1);
  }
  visit(0);
  if(cost<=limit*limit&&sets.length<=limit)return sets;
}
export function eligible(m,state,options={}){
  let conflict=false;
  const {x,slots}=state,acts=[],used=new Set();
  function seat(i,col){
    const j=(col-x[i])/m.s,t=m.carriers[i];
    if(Number.isInteger(j)&&j>=0&&j<t.size)return t.first+j;
  }
  for(const [id,{from,to,x:col}]of m.links.entries()){
    if(m.carriers[to].fixed||options.forward&&m.carriers[from].y>m.carriers[to].y)continue;
    const a=seat(from,col),b=seat(to,col);
    if(a==null||b==null||!slots[a]||slots[b])continue;
    if(used.has(a)||used.has(b))conflict=true;
    used.add(a);used.add(b);
    acts.push({id,a,b,token:slots[a]});
  }
  if(!conflict)return acts;
  const key=JSON.stringify(acts);
  const observed=m.choices?.get(key);
  if(observed)return observed;
  if(!options.arbitrate)return;
  const sets=allocations(acts);
  if(sets)return options.arbitrate(key,sets);
}
export function exchange(m,s,move,options={}){
  if(!move)return {state:s,waves:[],events:[]};
  if(!shiftCarrier(m,s,move.i,move.q))return;
  const x=s.x.slice(),slots=s.slots.slice(),state={x,slots};
  x[move.i]=move.q;
  const seen=new Set(),waves=[],events=[];
  // In an acyclic network each token can visit each seat at most once.
  // A repeated state or an exhausted effort bound is not a stable stop.
  let effort=m.n*m.n;
  for(;;){
    const list=eligible(m,state,options);
    if(!list)return;
    if(!list.length)return {state,waves,events};
    const key=slots.join();
    effort-=list.length;
    if(seen.has(key)||effort<0)return;
    seen.add(key);
    for(const a of list)slots[a.a]=0;
    for(const a of list)slots[a.b]=a.token;
    waves.push(list);events.push(...list);
    if(options.oneHop)return {state,waves,events};
  }
}
export function uncover(m,s,hidden){
  return hidden.length?hidden.some(t=>s.slots[t.k]===0):
    m.goals.length>0&&m.goals.every(t=>t.want===s.slots[t.k]);
}
// Any skipped intervention changes later alignments. Re-simulate the
// whole suffix and check its demand before accepting a cheaper program.
function shorten(m,start,route,options){
  const hidden=m.goals.filter(g=>g.want<0);
  let steps=route.steps.slice();
  for(let i=steps.length-1;i>=0;i--){
    let state=start;
    const kept=[];
    for(const [k,a] of steps.entries()){
      if(i===k||state.x[a.i]===a.q)continue;
      const z=exchange(m,state,a,options);
      if(!z)break;
      kept.push(a);
      state=z.state;
      if(uncover(m,state,hidden)){steps=kept;break}
    }
  }
  return {...route,steps};
}
export function arrange(m,s,left,options={}){
  let best;
  const attempts=[];
  for(const weight of options.weights??[3,1,.35]){
    const route=transport(m,s,Math.min(left,best?best.steps.length-1:left),
      {...options,reaction:exchange,weight,limit:best?3500:32000});
    if(!route)continue;
    const candidate=shorten(m,s,route,options);
    attempts.push([weight,route.expanded,route.steps.length,candidate.steps.length]);
    if(!best||candidate.steps.length<best.steps.length)best=candidate;
    if(best.steps.length<=1)break;
  }
  if(best)return {...best,attempts};
}
