// A move, chain of releases, rotation and reciprocal exchange all
// read from one prior arrangement. Each leg takes the next exposed
// occurrence. No output can be taken again during the same command.
// Arrival order matters when several legs have the same recipient.
import {batch} from './material-flow.mjs';
import {refusal} from './admission.mjs';

const single=()=>({limit:1});
export function relocate(places,legs,law=single){
  if(!legs.length)return;
  // Fail cheaply on the much more frequent one-leg simulations.
  if(legs.length===1){
    const [[from,to]]=legs;
    if(from===to||!places[from]?.length||!places[to]||
       refusal(places[to],places[from].at(-1),law(to)))return;
  }
  const taken=new Map(),changes=[];
  for(const [from,to]of legs){
    if(from===to||!Number.isInteger(from)||!Number.isInteger(to)||
        !Array.isArray(places[from])||!Array.isArray(places[to]))return;
    const at=taken.get(from)??0;
    if(at>=places[from].length)return;
    const item=places[from].at(-1-at);
    taken.set(from,at+1);
    changes.push({site:from,from:[item]},{site:to,to:[item]});
  }
  const updated=batch(changes,j=>places[j],j=>law(j).limit,()=>true);
  if(!updated)return;
  const next=places.slice();
  for(const [j,column]of updated){
    // Test against retained items and earlier arrivals only. The
    // receiver may have vacated a previously full position.
    if(legs.length>1){
      const prior=places[j].length-(taken.get(j)??0);
      const station=law(j);
      for(let i=prior;i<column.length;i++)
        if(refusal(column.slice(0,i),column[i],station))return;
    }
    next[j]=column;
  }
  return next;
}
// In a register of single places a vacancy is a state, never an item.
// A transfer to a full receiver needs an explicit return or onward leg.
export function routeHoldings(values,legs){
  const places=values.map(x=>x==null?[]:[x]);
  const next=relocate(places,legs);
  if(next)return next.map(t=>t.length?t[0]:null);
}
