// Expand a law in its *parameters* as well as in its main input.
// A known bridge to a matching representation licenses the question
// "could this predicate regulate the other law?", never an implicit
// conversion. In particular a monotone bridge does not entail that a
// historical condition persists. The time law is left open.
import {bindings} from './variable-arguments.mjs';
import {catalogue} from './possible-analogies.mjs';

const key=t=>[t.from,t.to,t.formula,t.method].join('/');
const shape=x=>x.split('/')[1];
export function parameterQuestions(contracts){
  const laws=catalogue(contracts);
  const results=[];
  for(const row of bindings(contracts)){
    const reference=key(row.contract);
    const questions=[];
    for(const slot of row.settings){
      if(!slot.type)continue;
      const compatible=laws.filter(t=>t.y===slot.type);
      const bridges=[];
      for(const bridge of compatible){
        if(bridge.law===reference||bridge.x===slot.type||shape(bridge.x)!==shape(bridge.y))continue;
        const sources=laws.filter(t=>t.y===bridge.x&&t.law!==reference&&t.law!==bridge.law);
        for(const source of sources)bridges.push({source:source.law,representation:source.y,
          suggestedBy:bridge.law,status:'possible'});
      }
      questions.push({argument:slot.argument,output:slot.type,direct:slot.sources,bridges,
        variesByMembership:shape(slot.type)==='set'});
    }
    results.push({reference,questions});
  }
  return {entries:results,requirements:['common domain and units','same referents over time',
    'valid projection into the parameter','time law','controlled variation','observable consequence']};
}
// Self-join a relation on either of its typed ports. The common variable
// is not supplied. Equality of outputs, a shared possibility and a joint
// realization at one instant are distinct. Neither direction presumes
// that the resulting property is wanted.
export function relationsOf(contracts){
  return catalogue(contracts).flatMap(t=>['x','y'].map(column=>({
    source:t.law,shared:t[column],free:column==='x'?t.y:t.x,
    column,distinctArguments:true,quantifier:'exists',
    readings:['present','possible independently','possible together'],
    roles:['achieve','preserve','avoid','prerequisite']
  })));
}
// All Boolean maps on two versions of a predicate. No correct setting
// is selected. Include both signs and the case of no dependence.
// The four columns are neither, former only, present only and both.
export function timeLaws(){
  return Array.from({length:16},(_,index)=>{
    const values=Array.from({length:4},(_,bit)=>Boolean(index&(1<<bit)));
    const [a,b,c,d]=values;
    return {index,values,dependsOnFormer:a!==b||c!==d,dependsOnPresent:a!==c||b!==d};
  });
}
export function projectedDomain(domain,earlier,now,hypothesis){
  const left=new Set(earlier),right=new Set(now),keys=new Set(domain);
  if(keys.size!==domain.length||[...left,...right].some(x=>!keys.has(x)))throw Error('Incompatible domain');
  if(hypothesis?.values?.length!==4||!Array.from(hypothesis.values).every(x=>typeof x==='boolean'))
    throw Error('Incomplete time law');
  return domain.filter(k=>hypothesis.values[Number(left.has(k))+2*Number(right.has(k))]);
}
