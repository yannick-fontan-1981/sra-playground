import {range} from './law-program.mjs';
export const opening=g=>({at:g.origin,where:g.initial.slice(),hand:g.hand.slice(),open:0,
  used:0,energy:g.meter.shown});
export const contexts=s=>[s.at,s.where.join('|'),s.hand.join(),s.open,s.used].join('/');
export const blocked=(s,d)=>contexts(s)+'#'+d;
const match=(g,a,i,options)=>options.colors?g.tools[i].ink===a.ink:g.tools[i].mask===a.mask;
export function transfer(g,s,d,gain,options={}){
  if(d===7)return {s:opening(g),d,kind:'reset',won:false};
  const u={...s,energy:s.energy-1};
  let kind='idle',id,lock=-1,supply=-1;
  if(d===5){
    const i=s.where.indexOf(s.at);
    if(i>=0){
      if(s.hand.length<g.slots.length){
        id=i;kind='take';
        u.hand=[...s.hand,id];u.where=s.where.slice();u.where[id]=null;
      }else kind='full';
    }else if(s.hand.length&&!g.targets.includes(s.at)&&options.deposit!==false){
      id=s.hand.at(-1);kind='store';
      u.hand=s.hand.slice(0,-1);u.where=s.where.slice();u.where[id]=s.at;
    }
  }else{
    const to=g.grid.get(s.at)[d];
    lock=g.doors.findIndex(t=>t.k===to);
    if(!g.nodes.has(to))kind='wall';
    else if(g.required.has(to)&&!s.hand.length)kind='empty arrival';
    else if(lock>=0&&!(s.open&(1<<lock))){
      const possible=s.hand.filter(j=>match(g,g.doors[lock],j,options));
      id=possible.find(j=>g.tools[j].reusable)??possible[0];
      if(id==null)kind='locked';
      else{
        kind='unlock';u.at=to;u.open|=1<<lock;
        if(!g.tools[id].reusable||options.reuse===false)u.hand=s.hand.filter(j=>j!==id);
      }
    }else{
      u.at=to;kind='walk';
      supply=g.stations.indexOf(to);
      if(supply>=0&&!(s.used&(1<<supply))){
        kind='refill';u.used|=1<<supply;
        u.energy+=gain;
      }
    }
  }
  const won=g.targets.includes(u.at);
  const exhausted=!won&&u.energy<=0&&kind!=='empty arrival';
  return {s:exhausted?opening(g):u,beforeReset:exhausted?u:undefined,
    kind,id,lock,supply,d,won,exhausted};
}
function schedule(e,pre){
  const path=[e];
  for(let item=pre;item?.edge;item=item.pre)path.push(item.edge);
  return path.reverse();
}
// A slot is ordered: a deposit pops the most recently acquired item.
// For an identical arrangement, matching, inventory order and set of
// spent refills, a cheaper prefix dominates because it retains more fuel.
export function allocation(g,start,budget,gain,options={},denied=new Set()){
  const q=[{s:start,depth:0}],seen=new Set([contexts(start)]);
  const limit=options.limit??220000;
  let empty=0,full=0;
  for(const t of q){
    if(seen.size>limit)return {cut:true,states:seen.size};
    if(t.depth>=budget)continue;
    for(const d of options.directions??[5,1,2,3,4]){
      if(denied.size&&denied.has(blocked(t.s,d)))continue;
      const edge=transfer(g,t.s,d,gain,options);
      if(edge.exhausted){empty++;continue}
      if(edge.kind==='full')full++;
      if(edge.won)return {path:schedule(edge,t),states:seen.size,empty,full};
      const k=contexts(edge.s);
      if(seen.has(k))continue;
      seen.add(k);
      q.push({s:edge.s,pre:t,edge,depth:t.depth+1});
    }
  }
  return {states:seen.size,empty,full};
}
export function viableAllocations(m,budget,prior,options={}){
  const {g,state}=m;
  const tool=g.tools.find(t=>t.alternatives);
  let best;
  // With an opaque slot, an inherited signature has a definite prediction.
  // Without that evidence keep alternative matches, and let a refusal
  // discriminate rather than naming an invisible type as observed.
  for(const mask of tool?.alternatives??[undefined]){
    if(tool)tool.mask=mask;
    const available=options.refill===false?[0]:[...new Set([prior??budget,budget])];
    for(const gain of available){
      const e=allocation(g,state,budget,gain,options,m.denied);
      if(!e.path)continue;
      if(!best||e.path.length<best.path.length)best={...e,mask,gain};
      break;
    }
  }
  if(best&&tool)tool.mask=best.mask;
  return best;
}
export function futureUses(g,path){
  return path.flatMap((e,i)=>['take','store','unlock','refill'].includes(e.kind)?[{
    turn:i+1,event:e.kind,site:e.s.at,tool:e.id,carrying:e.s.hand,
    nextUse:e.id==null?undefined:range(path.length).map(j=>j+1).find(j=>j>i+1&&path[j-1].id===e.id)??null
  }]:[]);
}

// Seek a reversible observation when the carried type is hidden. Depositing
// a tool exposes its rim. Stepping onto plain ground reveals the complete
// stencil. A single restart can recover the original allocation more cheaply
// than walking back and collecting it, with the information retained.
export function exposePossession(m,plan,budget,options={}){
  const {g,state:s}=m,tool=g.tools[s.hand.at(-1)];
  if(!plan||options.inspect===false||options.deposit===false||m.probed||
     !tool?.alternatives||tool.alternatives.length<2||s.energy<=2||
     contexts(s)!==contexts(opening(g))||plan.path.length+3>budget)return;
  const drop=transfer(g,s,5,0,options);
  if(drop.kind!=='store')return;
  for(const d of [1,2,3,4]){
    const move=transfer(g,drop.s,d,0,options);
    if(move.kind!=='walk'||move.won||move.exhausted)continue;
    return {path:[drop,move,transfer(g,move.s,7,0)],inspection:true,forecastCost:plan.path.length,
      states:plan.states,mask:plan.mask};
  }
}
