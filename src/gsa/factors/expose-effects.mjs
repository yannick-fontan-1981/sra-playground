// Design a matched contrast from reachable interventions first.
// No particular operation, relation, or consequence is presumed here.
// A reading is a set of jointly present attributes; undefined is unknown.
import {sameMembers} from './collections.mjs';

const notIn=(a,b)=>a.filter(k=>!b.includes(k));
export function rolesChanged(before,after){
  if(!before||!after)return;
  const add=notIn(after,before),remove=notIn(before,after);
  return {add,remove,size:add.length+remove.length};
}
export function contrastsFromEffects({current,actions,predict,read,known=()=>false,
  same=Object.is,attributeLimit=128}){
  const plans=[],effects=new Map(actions.map(a=>[a,predict(current,a)]));
  for(const a of actions){
    if(!effects.get(a))continue;
    const prior=read(current,a);
    if(!prior||prior.length>attributeLimit)continue;
    const altered=[],held=[];
    for(const b of actions){
      if(same(a,b)||!effects.get(b))continue;
      const s=effects.get(b),after=read(s,a);
      if(!after||after.length>attributeLimit)continue;
      const change=rolesChanged(prior,after);
      if(!change.size){
        if(predict(s,a))held.push(b);
      }else altered.push({b,after,change});
    }
    for(const item of altered)for(const c of held){
      if(same(c,item.b))continue;
      plans.push({a,c,prior,...item,known:!!known(a)});
    }
  }
  return plans.sort((u,v)=>v.change.size-u.change.size||Number(v.known)-Number(u.known));
}
export function comparable(plan,b,c){
  if(!b||!c)return;
  return {control:sameMembers(c,plan.prior),changed:!sameMembers(b,plan.prior),
    projected:sameMembers(b,plan.after),present:plan.change.add.every(k=>b.includes(k))&&
      plan.change.remove.every(k=>!b.includes(k))};
}
