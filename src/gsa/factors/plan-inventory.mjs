// Read-only provenance of a proposed intention. At decision time a
// later action may recognise itself in the previous proposal set.
// This never exposes that later action to a prior chooser.
import {opKey} from './effects.mjs';

export function lexicalStep(t){
  if(Number.isInteger(t)&&t>0&&t<6)return opKey({d:t});
  if(Array.isArray(t)&&t.length===2&&t.every(Number.isSafeInteger))return opKey({d:6,p:t});
  if(t&&Number.isInteger(t.d)&&t.d>0&&t.d<=6){
    if(t.d===6&&(!Array.isArray(t.p)||t.p.length!==2||!t.p.every(Number.isSafeInteger)))return;
    return opKey(t);
  }
}
function pair(t){
  const [a,b]=Array.isArray(t.route)?t.route:[];
  if(!t.command||lexicalStep(a)!==opKey(t.command))return;
  return lexicalStep(b);
}
export function inventory(held,plans){
  const key=opKey(held.command);
  const single=new Map(),connections=new Map(),opposite=new Map();
  for(const [i,p]of (plans??[]).entries()){
    if(!p.command)continue;
    const k=opKey(p.command),next=pair(p);
    const add=(map,what)=>{
      if(!map.has(what))map.set(what,{i,source:p.relation,ranked:p.utility>=held.utility});
    };
    add(single,k);
    if(k===key&&next)add(connections,next);
    if(next===key)add(opposite,k);
  }
  const expected=pair(held);
  return {answer(t){
    const id=opKey(t.command);
    return {available:!!plans,alternatives:single.size,distinct:key!==id,
      chosen:expected===id,proposed:connections.get(id),standalone:single.get(id),
      reverse:opposite.get(id),expected:expected!==undefined};
  }};
}
export class PlanInventory{
  constructor(limit=8){
    if(!Number.isInteger(limit)||limit<1||limit>16)throw Error('Need a bounded review');
    this.limit=limit;this.clear();
  }
  clear(){this.items=[]}
  record(held,plans){
    const earlier=this.items.map(t=>t.answer(held));
    this.items.unshift(inventory(held,plans));
    if(this.items.length>this.limit)this.items.pop();
    return earlier;
  }
}
