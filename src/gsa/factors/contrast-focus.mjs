// Focus on the element that differs between two hypotheses. It might
// be supplied, consumed, preserved or replaced by another operation.
// Names remain anonymous. The ranker never executes a predicted law.
import {difference} from './shared-conditions.mjs';

export function occurrences(x,out=new Map()){
  if(Number.isSafeInteger(x))out.set(x,(out.get(x)??0)+1);
  else if(x&&typeof x==='object')for(const v of Object.values(x))occurrences(v,out);
  return out;
}
export function mentions(t){
  if(!t)return new Set();
  const a=occurrences(t.old),b=occurrences(t.value);
  const names=new Set([...a.keys(),...b.keys()]);
  const edited=[...names].filter(k=>a.get(k)!==b.get(k));
  return edited.length?new Set(edited):names;
}
const common=(a,b)=>{
  let n=0;
  for(const k of a)if(b.has(k))n++;
  return n;
};
function focusOn(laws,nodes,displace){
  const marks=mentions(difference(...laws));
  if(!displace)return marks;
  const names=[...occurrences([...laws,...nodes.map(t=>t.values)]).keys()];
  return new Set([...marks].map(k=>names[(names.indexOf(k)+1)%names.length]));
}
const priority=(a,b)=>b.contacts-a.contacts||b.reach-a.reach||b.bridge-a.bridge||a.i-b.i;
export function concentrate(laws,nodes,changes,{displace=false}={}){
  const focus=focusOn(laws,nodes,displace);
  const points=nodes.map(({values,depth},i)=>({i,depth,hits:common(focus,new Set(values))}));
  points.sort((a,b)=>b.hits-a.hits||a.depth-b.depth||a.i-b.i);
  const cache=new Map();
  const names=d=>{
    if(!cache.has(d))cache.set(d,mentions(d));
    return cache.get(d);
  };
  const pairs=changes.map(([u,v],i)=>{
    const a=names(u),b=names(v),x=common(a,focus),y=common(b,focus);
    return {i,contacts:Number(x>0)+Number(y>0),reach:common(new Set([...a,...b]),focus),
      bridge:Number(common(a,b)>0)};
  });
  pairs.sort(priority);
  return {focus:[...focus],inputs:points.map(t=>t.i),pairs:pairs.map(t=>t.i)};
}
export function* schedule(inputs,pairs,style='pairs'){
  if(style==='pairs'){
    for(const j of pairs)for(const i of inputs)yield [i,j];
  }else if(style==='inputs'){
    for(const i of inputs)for(const j of pairs)yield [i,j];
  }else throw Error('Unknown priority');
}
