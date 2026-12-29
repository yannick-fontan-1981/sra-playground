import {accessFrom,immobile} from './viability.mjs';

// The support, actor landing and delivery site are three different roles.
// Some operations send the load into the space vacated by the actor.
export function maneuver(item,[support,landing,destination],occupied,reachable){
  const open=p=>p===item||!occupied.has(p);
  const contact=reachable.has(support)&&open(support);
  const receiving=destination!==item&&landing!==destination&&open(destination);
  const feasible=contact&&receiving&&open(landing);
  return {contact,receiving,feasible,...feasible&&{actor:landing,item:destination}};
}
export function denyOne(item,op,occupied,reachable){
  const without=new Set(reachable);without.delete(op[0]);
  const blocked=new Set(occupied);blocked.add(op[2]);
  return {normal:maneuver(item,op,occupied,reachable),
    noAccess:maneuver(item,op,occupied,without),
    noReceipt:maneuver(item,op,blocked,reachable)};
}
export function freedom(actor,items,adjacent,departures){
  const blocked=new Set(items);
  const zone=accessFrom(actor,adjacent,blocked);
  const options=items.flatMap(item=>(departures[item]??[]).flatMap(op=>
    maneuver(item,op,blocked,zone).feasible?[{item,op}]:[]));
  return {accessible:zone.size,options};
}
export function afterDeposit(actor,items,adjacent,departures,targets){
  const {options}=freedom(actor,items,adjacent,departures);
  return options.slice(0,32).map(({item,op})=>{
    const [,landing,to]=op,after=items.map(i=>i===item?to:i);
    const next=freedom(landing,after,adjacent,departures);
    return {item,op,held:after.filter(i=>targets.includes(i)).length,zone:next.accessible,
      restart:next.options.some(t=>t.item===to),others:next.options.filter(t=>t.item!==to).length};
  });
}
export function pinnedUses(actor,items,adjacent,departures,targets){
  const stuck=immobile(items,departures,set=>accessFrom(actor,adjacent,set));
  return stuck.map(item=>({item,terminal:targets.includes(item)}));
}
export function alternativeExit(actor,items,adjacent,departures,item){
  const remaining=items.filter(i=>i!==item);
  const coupled=freedom(actor,items,adjacent,departures).options.filter(t=>t.item===item);
  const alone=freedom(actor,[item],adjacent,departures).options;
  const releases=remaining.filter(drop=>freedom(actor,items.filter(i=>i!==drop),adjacent,departures)
    .options.some(t=>t.item===item));
  return {coupled:coupled.length,alone:alone.length,releases};
}
export function examineManeuvers(state,adjacent,departures,targets){
  const {actor,items}=state;
  const zone=accessFrom(actor,adjacent,new Set(items)),blocked=new Set(items);
  const receipts=items.slice(0,8).flatMap(item=>departures[item].slice(0,4).map(op=>
    ({item,op,...denyOne(item,op,blocked,zone)})));
  const prices=afterDeposit(actor,items,adjacent,departures,targets);
  const fixed=pinnedUses(actor,items,adjacent,departures,targets);
  const exits=fixed.slice(0,4).map(({item})=>({item,...alternativeExit(actor,items,adjacent,departures,item)}));
  return {receipts,prices,fixed,exits};
}
