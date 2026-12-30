// The same external intervention, offered to both proposed computations
// at a specified boundary. This module cannot interrogate an environment.
import {derive} from './finite-relations.mjs';
import {sameEncoding as same,indices,distinct} from './collections.mjs';
const fields=new Map(Object.entries({order:'events',update:'edits',retention:'steps',visible:'layers',
  selection:'actions',chain:'links',balance:'changes',exchange:'swaps'}));
export const stages=f=>fields.get(f);
const sharing=(a,b)=>a.filter(x=>b.some(y=>same(x,y)));
function invent(f,names,width){
  switch(f){
    case 'order':return names.flatMap(x=>[{add:[x]},{remove:[x]}]);
    case 'selection':return names;
    case 'retention':return names.flatMap(x=>[{acquire:[x]},{keep:names.filter(y=>y!==x)}]);
    case 'visible':return indices(width).flatMap(i=>names.map(x=>indices(width).map(j=>i===j?x:null)));
    case 'update':return indices(width).flatMap(at=>names.map(put=>({at,put})));
    case 'chain':return names.flatMap(x=>names.map(y=>names.map(k=>[k,k===x?y:k])));
    case 'exchange':return indices(width).flatMap(i=>indices(i).map(j=>[j,i]));
    case 'balance':return indices(width).flatMap(i=>[-1,1].map(x=>indices(width).map(j=>i===j?x:0)));
    default:return [];
  }
}
export function additions(f,laws,names,width){
  const key=stages(f);
  if(!key)return [];
  const common=sharing(...laws.map(h=>h[key])),items=[],used=new Set();
  for(const [origin,operations]of [['common',common],['constructed',invent(f,distinct(names),width)]]){
    for(const op of operations){
      const code=JSON.stringify(op);
      if(!used.has(code)){items.push({origin,op});used.add(code)}
    }
  }
  return items;
}
export function schedules(f,laws){
  const key=stages(f);
  if(!key)return [];
  const lengths=laws.map(h=>h[key].length),n=Math.min(...lengths);
  const unequal=lengths[0]!==lengths[1];
  const plans=[{place:'first',cuts:[0,0]},{place:'continue',cuts:lengths}];
  for(let k=1;k<=n;k++){
    if(k===n&&!unequal)continue;
    plans.push({place:'during',cuts:[k,k],unequal,boundary:k===n});
  }
  return plans;
}
export function extendAt(f,law,index,operation){
  const name=stages(f),xs=law[name];
  if(!Number.isInteger(index)||index<0||index>xs.length)throw Error('Unavailable cut');
  return {...law,[name]:[...xs.slice(0,index),operation,...xs.slice(index)]};
}
const readable=pair=>!!pair[0]&&!!pair[1];
export const separates=pair=>readable(pair)&&!same(...pair);
export function compareAt(f,laws,x,plan,op){
  return laws.map((h,i)=>derive(f,x,extendAt(f,h,plan.cuts[i],op)));
}
export function follow(f,laws,x,plan,op){
  const k=stages(f);
  const pieces=laws.map((h,i)=>{
    const start={...h,[k]:h[k].slice(0,plan.cuts[i])};
    const full=extendAt(f,h,plan.cuts[i],op);
    const withOp=extendAt(f,start,plan.cuts[i],op);
    const restored={...full,[k]:full[k].filter((v,j)=>j!==plan.cuts[i])};
    if(!same(restored,h))throw Error('The disputed operation changed');
    return [derive(f,x,h),derive(f,x,start),derive(f,x,withOp),derive(f,x,full)];
  });
  const [old,start,after,out]=indices(4).map(j=>pieces.map(q=>q[j]));
  if(!readable(old)||!same(...old)||!separates(out))throw Error('Require an observable contrast');
  // The external consumer is literally the same on each side.
  const outside=old.map(y=>derive(f,y,{...laws[0],[k]:[op]}));
  if(!same(...outside))throw Error('Impossible difference from equal observations');
  const [a,b]=schedules(f,laws),first=compareAt(f,laws,x,a,op),continued=compareAt(f,laws,x,b,op);
  const when=!readable(start)||!readable(after)?'unavailable':separates(start)?'prefix':
    separates(after)?'admission':'suffix';
  return {old,start,after,out,outside:outside[0]??null,first,continued,when};
}
