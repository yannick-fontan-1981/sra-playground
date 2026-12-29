// A position is not an identity. During an exchange both moved
// objects can acquire a new source. The operations below have no
// screen dependencies. The evidence adapter checks every site.
import {sameSequence,distinct} from './collections.mjs';
import {key} from './scene.mjs';
import {routeHoldings} from './relocation.mjs';
export function exchange(state,from,to){
  if(from===to||state[from]==null||to<0||to>=state.length)return;
  return routeHoldings(state,state[to]==null?[[from,to]]:[[from,to],[to,from]]);
}
export function locations(places){
  if(places.some(t=>t.length>1))return;
  return places.map(t=>t[0]??null);
}
export function commitment(spec){
  const goals=spec.items.map(t=>t.where[0]);
  if(spec.items.some(t=>t.where.length!==1)||distinct(goals).length!==goals.length||
    goals.some(i=>spec.capacity[i]!==1)||spec.precedence)return;
  return goals;
}
export function restoreLayout(state,goals,swaps=false){
  const unsettled=goals.filter((to,i)=>state[to]!==i);
  const moves=[];
  let now=state.slice();
  // First close chains into empty sites. A residual cycle requires
  // an actual exchange capability, never just a free visual slot.
  if(goals.some((j,i)=>!now.includes(i)||j<0||j>=now.length)||
     distinct(goals).length!==goals.length)return;
  for(let left=unsettled.length;left>0;left--){
    const candidates=goals.flatMap((j,i)=>now[j]!==i?[i]:[]);
    if(!candidates.length)break;
    const free=candidates.find(i=>now[goals[i]]==null);
    if(free==null&&!swaps)return;
    const item=free??candidates[0];
    const from=now.indexOf(item),to=goals[item];
    moves.push({from,to,item,displaced:now[to]});
    now=exchange(now,from,to);
  }
  if(goals.some((j,i)=>now[j]!==i))return;
  return {moves,finished:now};
}
// Construct a direct proof of the same final allocation. Show the
// precise steps on which merely erasing a detour would read a stale
// address. Rebind by identity; refuse if a necessary move is illegal.
export function simplify(opening,history,goals,swaps=false){
  if(!opening)return;
  let v=opening;
  const facts=[];
  for(const [index,{from,to}]of history.entries()){
    const item=v[from];
    if(item==null)return;
    const next=exchange(v,from,to);
    if(!next)return;
    const read=facts.findLast(t=>t.from===from||t.to===from);
    facts.push({index,item,from,to,replaces:v[to],source:read?.index??null,direct:goals[item]===to});
    v=next;
  }
  if(!goals.every((j,i)=>v[j]===i))return;
  const reduced=restoreLayout(opening,goals,swaps);
  if(!reduced||!sameSequence(v,reduced.finished))return;
  let raw=opening;
  const stale=[];
  const removed=[];
  for(const t of facts){
    if(!t.direct){removed.push(t.index);continue}
    if(raw[t.from]!==t.item)stale.push(t.index);
    raw=exchange(raw,t.from,t.to)??raw;
  }
  return {removed,stale,erasureWorks:sameSequence(raw,v),rebuilt:reduced.moves,
    saved:history.length-reduced.moves.length,dependencies:facts.map(t=>t.source)};
}
export function stockSignature(spec,s){
  const goals=commitment(spec);
  const initial=locations(spec.places);
  if(!goals||!initial||initial.some((v,j)=>v!=null&&v!==j))return;
  const points=spec.sites.map(v=>key(v.p)),kinds=spec.sites.map(v=>v.kind);
  if(distinct(points).length!==points.length)return;
  const present=new Set(s.objects.map(v=>key(v.p)+'/'+v.kind));
  if(!points.every((v,j)=>present.has(v+'/'+kinds[j])))return;
  const empty=distinct(initial.flatMap((v,i)=>v==null?[kinds[i]]:[]));
  if(empty.length!==1||kinds.slice(0,goals.length).includes(empty[0]))return;
  return {points,kinds:kinds.slice(0,goals.length),empty:empty[0],initial,goals};
}
export function matchesStock(s,stock,state){
  if(!s||!stock||!state||stock.points.length!==state.length)return false;
  const present=new Set(s.objects.map(v=>key(v.p)+'/'+v.kind));
  return stock.points.every((pt,i)=>present.has(pt+'/'+(state[i]==null?stock.empty:stock.kinds[state[i]])));
}

// An acyclic agenda grounded on a physical stock. Keep an action
// journal even across a sibling's intervention. Bind the next holding
// from the verified screen, not from the proposed destination.

// Logical provenance includes a passive displacement at either end.
export function origins(initial,history){
  const owner=initial.map(()=>null),facts=[];
  let state=initial;
  for(const [j,{from,to}]of history.entries()){
    const item=state[from],other=state[to];
    const after=exchange(state,from,to);
    if(!after)return;
    facts.push({item,other,from,to,via:owner[from],swapVia:owner[to]});
    owner[from]=other==null?null:j;owner[to]=j;state=after;
  }
  return {facts,state};
}
export function excise(initial,trace,drop,swaps){
  let state=initial;
  const replay=[],changed=[];
  for(const [j,t]of trace.facts.entries()){
    if(drop.has(j))continue;
    const from=state.indexOf(t.item);
    if(from!==t.from)changed.push({j,before:t.from,after:from});
    if(from===t.to)continue;
    if(from<0||(!swaps&&state[t.to]!=null))return {ok:false,blocked:j,changed};
    replay.push({from,to:t.to});state=exchange(state,from,t.to);
  }
  return {ok:sameSequence(state,trace.state),replay,changed,saved:trace.facts.length-replay.length};
}
function examineRepair(initial,moves,goals,swaps){
  const trace=origins(initial,moves);
  if(!trace)return;
  const trials=[];
  for(const [i,t]of trace.facts.entries()){
    if(t.to===goals[t.item])continue;
    const k=trace.facts.findIndex((q,k)=>k>i&&(q.item===t.item||q.other===t.item));
    if(k<0)continue;
    const result=excise(initial,trace,new Set([i,k]),swaps);
    trials.push({pair:[i,k],...result});
    if(trials.length===8)break;
  }
  return trials;
}

export class Stock{
  constructor(contract,scopedPrograms=false){
    this.scopedPrograms=scopedPrograms;
    this.contract=contract;this.state=contract.initial;this.events=[];
  }
  expect(from,to){
    const next=exchange(this.state,from,to);
    if(!next)return;
    const displaced=this.state[to];
    const earlier=this.events.findLastIndex(t=>t.from===from||t.to===from);
    return {from,to,item:this.state[from],displaced,source:earlier,positions:next};
  }
  record(from,to,scene){
    const event=this.expect(from,to);
    if(!event||!matchesStock(scene,this.contract,event.positions))return;
    this.state=event.positions;
    this.events.push(event);
    if(event.displaced!=null)this.swaps=true;
    return event;
  }
  residual(focus){
    const {goals,initial}=this.contract;
    const draft=restoreLayout(this.state,goals,this.swaps);
    if(!draft)return;
    if(focus!=null&&draft.moves[0]?.from!==focus){
      const item=this.state[focus],to=goals[item];
      if(to==null||to===focus||this.state[to]!=null&&!this.swaps)return;
      const rest=restoreLayout(exchange(this.state,focus,to),goals,this.swaps);
      if(!rest)return;
      draft.moves=[{from:focus,to,item,displaced:this.state[to]},...rest.moves];
    }
    const merged=this.events.concat(draft.moves);
    const projection=simplify(initial,merged,goals,this.swaps);
    if(!projection)return;
    if(this.scopedPrograms&&this.events.length)projection.repairs=examineRepair(initial,merged,goals,this.swaps);
    return {moves:draft.moves.map(t=>[t.from,t.to]),projection,
      observed:this.events.length,remaining:draft.moves.length};
  }
}
