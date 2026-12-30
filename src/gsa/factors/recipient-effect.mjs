import {readContributions,recentlyMoved} from './credited-relations.mjs';
import {predicates} from './contribution-table.mjs';
import {general,subtract,typeOf} from './order-readings.mjs';
const slot=new Map(predicates.map((k,i)=>[k,i]));
function encode(t){
  const index=slot.get(t);
  if(index===undefined)throw Error('Unknown role '+t);
  return index;
}
export function recipientReader(s,a,n,motion){
  const prior={s,command:a,motion};
  const before=readContributions(s,prior,motion);
  const after=readContributions(n,prior,recentlyMoved(s,a,n,motion));
  return b=>{
    const left=general(before(b)),right=general(after(b));
    const delta=subtract(right,left);
    return {kind:typeOf(a)+'.'+typeOf(b),base:left.map(encode),end:right.map(encode),
      change:delta.map(([k,v])=>(encode(k)+1)*v)};
  };
}
