// Describe a transformation by what it preserves and changes, without
// naming a single local value or using the historical desired effect.
import {sameEncoding as same,encoded} from './collections.mjs';
import {proposedEdits,primaryCapacity} from './argument-invention.mjs';
import {derive} from './finite-relations.mjs';
import {estimate} from './learn-circumstances.mjs';

function leaves(x){
  if(x===undefined)return [];
  if(x!==null&&typeof x==='object')return Object.values(x).flatMap(leaves);
  return [x];
}
const portion=(x,n)=>!x?'none':x===n?'all':'some';
const size=n=>!n?'empty':n===1?'singleton':'multiple';
const order=(u,v)=>u>v?'grows':u<v?'shrinks':'same';
function common(left,right){
  const items=new Set(right);
  return left.filter(v=>items.has(v));
}
function relation(key,x,y,others){
  const old=leaves(x),now=leaves(y),context=leaves(others);
  const before=new Set(old),after=new Set(now);
  const lost=[...before].filter(k=>!after.has(k)),added=[...after].filter(k=>!before.has(k));
  const facts=[];
  const add=(k,cond=true)=>{if(cond)facts.push(key+'/'+k)};
  add('absent',x===undefined);add('scalar',y==null||typeof y!=='object');
  add('before/'+size(old.length));add('after/'+size(now.length));
  add('volume/'+order(now.length,old.length));add('variety/'+order(after.size,before.size));
  add('multiplicity/'+order(now.length-after.size,old.length-before.size));
  add('sharedBefore/'+portion(common(old,context).length,old.length));
  add('sharedAfter/'+portion(common(now,context).length,now.length));
  add('kept/'+portion(common(old,now).length,old.length));
  add('removed/'+size(lost.length));add('added/'+size(added.length));
  add('removedShared/'+portion(common(lost,context).length,lost.length));
  add('addedShared/'+portion(common(added,context).length,added.length));
  add('startsEqual',!!old.length&&old[0]===now[0]);
  add('endsEqual',!!old.length&&old.at(-1)===now.at(-1));
  add('reversal',same(old.toReversed(),now));
  add('containsNull',now.includes(null));
  add('orderedOverlap',common(old,now).length>0&&same(common(old,now),common(now,old)));
  add('sameSequence',same(old,now));
  if(Array.isArray(y)){
    add('structured',y.some(v=>v!==null&&typeof v==='object'));
    add('repeatedParts',new Set(y.map(encoded)).size<y.length);
  }
  return facts;
}
export function editFacts(opening,candidate){
  const {term,edit,model}=candidate,field=term==='values';
  const old=field?opening.values:opening.law[term];
  const next=field?model.values:model.law[term];
  const other=field?opening.law:[opening.values,...Object.entries(opening.law).filter(([k])=>k!==term).map(t=>t[1])];
  return ['source/'+(field?'operand':'rule'),'edit/'+edit,...relation('argument',old,next,other)];
}
export function consequenceFacts(opening,base,{model,values,term,facts}){
  const context=term==='values'?model.values:model.law[term];
  return [...facts,...relation('effect',base,values,context),
    ...relation('read',model.values,values,model.law),
    ...relation('context',opening.values,values,context)];
}
export function inventory(formula,opening,priority){
  const candidates=proposedEdits(formula,opening,{limit:Number.MAX_SAFE_INTEGER,priority});
  return candidates.map((t,i)=>({...t,original:i,facts:editFacts(opening,t)}));
}
export function speculate(formula,opening,catalogue,limit,tree,depth){
  if(!Number.isSafeInteger(limit)||limit<0)throw Error('Invalid budget');
  const cap=Math.min(limit,primaryCapacity(formula,opening));
  const ranked=catalogue.map(t=>({t,p:tree?estimate(tree,t.facts,depth):0}));
  ranked.sort((a,b)=>b.p-a.p||a.t.original-b.t.original);
  const baseline=derive(formula,opening.values,opening.law);
  const entries=ranked.slice(0,cap).map(({t,p})=>{
    const values=derive(formula,t.model.values,t.model.law);
    const seen={...t,p,values};
    if(values!=null&&!same(values,baseline))seen.detail=consequenceFacts(opening,baseline,seen);
    return seen;
  });
  return {baseline,entries};
}
export function retain(observed,keep,tree,depth){
  if(!Number.isSafeInteger(keep)||keep<1)throw Error('Invalid capacity');
  const ranked=observed.entries.filter(t=>t.detail).map((t,i)=>({t,i,p:tree?estimate(tree,t.detail,depth):0}));
  ranked.sort((a,b)=>b.p-a.p||a.i-b.i);
  const selected=[],seen=new Set();
  for(const {t}of ranked){
    const k=encoded(t.values);
    if(seen.has(k))continue;
    selected.push(t);seen.add(k);
    if(selected.length===keep)break;
  }
  return selected;
}
