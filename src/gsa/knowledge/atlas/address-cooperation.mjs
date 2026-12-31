// Two ways to read a scene that did not admit a moving-body model.
// Common budget and public channel. Neither reader is told the other
// one's interpretation, sponsor or desired command.
import {createAddressReader} from './address-reader.mjs';
import {createFieldReader} from './field-reader.mjs';

function forecast(receipt){
  if(!receipt)return;
  const {target,p,origin,claims,condition,trace}=receipt;
  return {target,p,origin,trace,condition,arrivals:claims.map(({id,h})=>({
    id,from:h.origin,to:h.destination,pixels:h.changes.length
  }))};
}

function describe(r,field){
  const {given,assessment:t,forecast:f,reason,path,cost}=r.proof;
  const projected=forecast(f);
  const intent=t.condition&&!t.condition.released&&t.missing?.length?'conditional':
    t.scope==='trail'||t.threatened?'coverage':'access';
  return {command:r.command,proof:{
    project:{kind:'address',intent,law:given.relation,site:given.where,
      observed:given.confirmedMovements,scope:t.scope,obstruction:t.threatened,
      continuation:path,goal:given.receptor[0],question:t.question,requires:t.missing,
      condition:t.condition,forecast:projected,reason,revalidated:t.revalidated,
      ...t.application&&{application:t.application},
      ...t.due&&{due:t.due},...t.discharge&&{discharge:t.discharge},
      origin:field.boxes[given.where],region:field.boxes[f.target],
      choices:t.allowed.map(i=>field.points[i])},
    terms:[...new Set(cost.calls.flatMap(t=>t.used??[]))],branches:cost.branches
  }};
}

export function createJointFieldReader(options){
  const indication=createFieldReader(options);
  let domain,field,latest;
  const address=createAddressReader({
    charge:options.charge,direct:options.direct,recordBounds:true,
    dependencies:!options.noConditions,noProtection:!!options.noProtection,
    carryArrival:options.carryArrival,
    noReuse:!!options.noReuse,withdrawScope:options.withdrawScope,trackDischarge:options.trackDischarge,
    trace(t){latest=t}
  });
  function boundary(change){
    domain=field=latest=undefined;
    address.boundary(change);
    indication.boundary(change);
  }
  function consider(input,shared){
    const initial=shared.ledger.cost.branches;
    if(domain!=='address'){
      const r=indication.consider(input,shared);
      if(r||domain==='indication'){domain='indication';return r}
    }
    const capacity=shared.capacity-shared.ledger.cost.branches+initial;
    if(!domain&&capacity<4)return;
    const reply=address.consider(input,{...shared,capacity,scene:domain?undefined:shared.scene});
    if(!reply)return;
    domain='address';
    if(latest.field)field=latest.field;
    return describe(reply,field);
  }
  function commit(input){
    if(domain!=='address')return indication.commit(input);
    const receipt=address.commit(input);
    return {kind:domain,measured:!!receipt.receipt,reading:forecast(receipt.receipt)};
  }
  function receive(input){
    if(domain!=='address')return indication.receive(input);
    const {cost,...r}=address.receive(input);
    return {...r,kind:domain,status:input.credit?'credit':r.lack??
      (r.displaced?'arrival':r.denied?'denial':'unmeasured'),
      terms:[...new Set(cost.calls.flatMap(t=>t.used??[]))],branches:cost.branches};
  }
  function dropLastInference(){
    return domain==='address'?address.dropLastInference():indication.dropLastInference();
  }
  return {boundary,consider,commit,receive,...options.withdrawScope&&{dropLastInference}};
}
