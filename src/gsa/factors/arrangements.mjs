// Search over an observed relation, not over known configurations.
// Current control and the unordered distribution of the other actors
// jointly determine the next state. A certified change in the ground
// also becomes a state variable for subsequent access.
import {ascending as asc} from './collections.mjs';
import {unit,move,at,key} from './scene.mjs';
import {offset} from './couplings.mjs';
import {costGoal,alternatives,reconsider,untilChange} from './search.mjs';
import {priorities} from './substances.mjs';
import {immobile,accessFrom} from './viability.mjs';
import {assign} from './permutation.mjs';
import {examineManeuvers} from './maneuver-tests.mjs';

export function sign(moves){return moves.join(',')}
export function plan(model,actions,budget,attempted,{limit=30000,suffix,unassigned=false,release=true,resume,mobilityTrials=false}={}){
  const {actor,places,target,ids,floors,m,contract}=model;
  const {h,k}=contract,count=places.length;
  const reaching=!!contract.entry;
  const atGoal=sign(target);
  const squares=m.cells.length;
  const need=model.requirement;
  if(need&&!reaching)throw Error('An access intention needs a destination');
  const stocked=i=>floors[i]||need?.mutable.has(i)||need?.passages.has(i);
  const satisfied=(actor,items)=>need.sites.every(i=>items.includes(i)||need.acceptsActor&&i===actor);
  const pathOpen=(i,x)=>floors[i]||need&&(x.changed.includes(i)||
    need.passages.has(i)&&satisfied(x.actor,x.items));
  const add=(p,d)=>ids.get(key(at(m.cells[p].p,d)));
  const reverse=Array.from({length:squares},()=>[]);
  const source=Array.from({length:squares},()=>[]);
  // Relay and changing terrain can release an otherwise trapped group.
  const fixed=release&&!reaching&&!need&&!contract.relay&&!unassigned&&count>1;
  const departures=fixed&&Array.from({length:squares},()=>[]);
  const adjacent=fixed&&Array.from({length:squares},()=>[]);
  const entries=reaching&&Array.from({length:squares},()=>[]);
  const operations=actions.filter(move).map(d=>{
    const v=unit[d],from=offset(h,v),to=offset(k,v);
    const translation=[to[0]-from[0],to[1]-from[1]];
    const route=floors.map((ok,i)=>{
      if(!ok&&!stocked(i))return;
      const next=add(i,v),old=add(i,from),last=add(i,to);
      if(!stocked(next))return;
      if(reaching)entries[next].push(i);
      if(fixed)adjacent[i].push(next);
      if(stocked(old)&&stocked(last)){
        reverse[last].push(old);source[old].push(i);
        if(fixed&&last!==next&&last!==old)departures[old].push([i,next,last]);
      }
      return {old,last,next};
    });
    return {command:d,project:x=>{
      const r=route[x.actor];
      if(!r)return;
      const {old,next}=r;
      let items=x.items,last=r.last,partners=0,changed=x.changed;
      if(need&&!pathOpen(next,x))return;
      if(items.includes(old)){
        if(contract.relay&&last!==old){
          while(items.includes(last)){last=add(last,translation);partners++}
        }
        if(items.includes(last)||next===last||next!==old&&items.includes(next))return;
        if(pathOpen(last,x))items=items.map(t=>t===old?last:t).sort(asc);
        else if(need?.mutable.has(last)){
          if(items.length<=need.sites.length-Number(need.acceptsActor))return;
          items=items.filter(t=>t!==old);
          changed=[...changed,last].sort(asc);
        }else return;
      }else if(items.includes(next))return;
      if(fixed&&items!==x.items&&trapped(next,items))return;
      return {state:need?{actor:next,items,changed}:{actor:next,items},partners};
    }};
  });
  // Distances in the reverse relation relax collisions and control.
  // The assignment price is a lower bound because a step changes at
  // most one member and any successful matching covers every target.
  const estimates=new Map();
  const bounds=target.map(g=>{
    const distance=new Map([[g,0]]),todo=[g];
    for(const p of todo)for(const t of (reaching?entries:reverse)[p]){
      if(!distance.has(t)){distance.set(t,distance.get(p)+1);todo.push(t)}
    }
    return distance;
  });
  if(fixed)for(const [p,options] of departures.entries()){
    departures[p]=options.filter(([, ,last])=>bounds.some(table=>table.has(last)));
  }
  const traps=new Map();
  function trapped(at,items){
    const config=at+'@'+sign(items);
    if(!traps.has(config)){
      const stuck=immobile(items,departures,blocked=>accessFrom(at,adjacent,blocked));
      traps.set(config,stuck.some(i=>!target.includes(i)));
    }
    return traps.get(config);
  }
  const travel=(p,q)=>{const a=m.cells[p].p,b=m.cells[q].p;return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])};
  function remaining(items){
    const key=sign(items);
    if(estimates.has(key))return estimates.get(key);
    const costs=items.map(i=>bounds.map(u=>u.get(i)??squares*count+1));
    if(unassigned){
      const relaxed=costs.reduce((sum,row)=>sum+Math.min(...row),0);
      estimates.set(key,relaxed);return relaxed;
    }
    const allocation=assign(costs);
    const dist=allocation.reduce((s,j,i)=>s+costs[i][j],0);
    estimates.set(key,dist);return dist;
  }
  function estimate(s){
    if(reaching)return bounds[0].get(s.actor)??Infinity;
    const d=remaining(s.items);
    if(d===0)return 0;
    let gap=Infinity;
    for(const x of s.items)for(const y of source[x])gap=Math.min(gap,travel(s.actor,y));
    return d+gap;
  }
  const initial=need?{actor,items:places,changed:[]}:{actor,items:places};
  const holds=s=>reaching?s.actor===target[0]:sign(s.items)===atGoal;
  if(holds(initial))return;
  const lb=fixed&&trapped(actor,places)?Infinity:estimate(initial);
  if(lb>budget)return {blocked:true,lb,cut:false,expanded:0};
  const contractGoal=costGoal(holds,{worth:1});
  const scrutinize=path=>mobilityTrials&&fixed&&path?.length?
    {maneuver:[initial,...path.flatMap(({edge},j)=>edge.state.items!==(j?path[j-1].edge.state:initial).items?[edge.state]:[])].slice(0,6)
      .map(s=>examineManeuvers(s,adjacent,departures,target))}:{};
  const avoid=op=>attempted?.has(String(op.command));
  const candidate=resume?.commands??(reaching?suffix:undefined);
  if(candidate?.length){
    const continuation={paths:[]};
    const checked=reconsider(continuation,initial,operations,contractGoal,candidate,{remaining:budget,avoid});
    const path=continuation.paths[0]?.path;
    if(checked.selected&&(!resume||resume.proof(path)))
      return {path,expanded:0,cut:false,checked,lb,...scrutinize(path),...resume&&{resumed:true}};
  }
  const approaches=contract.search?.approaches??[false,true];
  const prioritiesOf=need&&approaches.length?approaches.map(occupied=>{
    const bias=priorities(model,entries,reverse,source,travel,assign,occupied);
    return t=>estimate(t)+bias(t);
  }):estimate;
  const effort={expanded:0,limit:2000000};
  const grouped=need&&!contract.search?.noSegments&&untilChange(operations,holds,x=>x.actor,(a,b)=>a.items!==b.items,avoid,effort);
  const result=alternatives(initial,grouped||operations,[contractGoal],{
    limit,remaining:budget,complete:holds,estimate:prioritiesOf,identify:s=>s.actor+'@'+sign(s.items)+(need?'#'+sign(s.changed):''),avoid
  });
  if(grouped)for(const x of result.paths)x.path=x.path.flatMap(t=>t.edge.segment);
  const checked=reconsider(result,initial,operations,contractGoal,suffix,{remaining:budget,avoid});
  const path=result.paths[0]?.path;
  const cut=result.cut||!!effort.cut;
  return {path,expanded:result.expanded,cut,blocked:!path&&!cut,...scrutinize(path),
    checked,possible:estimates.size,lb,...grouped&&{effort:effort.expanded}};
}

export function access(m,menu,left,tried,change){
  if(!change?.size)return;
  const {floors,actor,places,ids,contract}=m;
  const changed=[...change.keys()].filter(i=>m.m.cells[i].code===change.get(i).now||i===actor);
  const live=changed.filter(i=>!floors[i]);
  const past=change.extension;
  if(past&&!past.gate.every(t=>changed.some(i=>key(m.m.cells[i].source)===key(t.p))))return;
  if(!live.length&&!past)return;
  const reach=allowed=>{
    let taken=new Map([[actor,[]]]),todo=[actor];
    const choices=menu.filter(move);
    for(const i of todo){
      const row=taken.get(i);
      if(row.length>=left)continue;
      for(const d of choices){
        if(!row.length&&tried?.has(String(d)))continue;
        const next=ids.get(key(at(m.m.cells[i].p,unit[d])));
        if(next==null||taken.has(next)||places.includes(next)||!allowed.has(next))continue;
        const touch=ids.get(key(at(m.m.cells[i].p,offset(contract.h,unit[d]))));
        if(places.includes(touch))continue;
        taken.set(next,[...row,{command:d,edge:{state:{actor:next,items:places}}}]);
        todo.push(next);
      }
    }
    return taken;
  };
  const candidates=[];
  for(const [i,t]of contract.initial.cells.entries()){
    if(change.extension&&key(change.extension.destination)!==key(t.source))continue;
    if(t.copies!==1||t.fragments.length<2||t.code!==m.m.cells[i].code||floors[i]||change.has(i)||places.includes(i))continue;
    const open=new Set(floors.flatMap((v,z)=>v?[z]:[]));
    open.add(i);
    if(!change.extension&&reach(open).has(i))continue;
    for(const j of live)open.add(j);
    const path=reach(open).get(i);
    if(path)candidates.push({path,extension:change.extension??{gate:live.map(j=>({p:m.m.cells[j].source,ref:change.get(j).ref})),destination:t.source}})
  }
  if(candidates.length===1){change.extension=candidates[0].extension;return candidates[0]}
}
