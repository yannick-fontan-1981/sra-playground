// Ask how to act in a new context using trials in a second, related
// context. A parent forecasts both. No access to the new answer until
// after the decision. Unknown outcomes do not refute an explanation.
import {encoded} from './collections.mjs';
import {valueOfTests} from './decision-value.mjs';

const known=v=>v!==undefined&&v!==null;
export function consistent(family,record){
  return family.filter(row=>record.every(({input,observed})=>{
    const y=row.survey[input];
    return !known(observed)||!known(y)||encoded(y)===encoded(observed);
  }));
}
const cost=q=>(q.cost??1)+(q.restore??0);
export function consultation(family,{record=[],probes=[],targets,remaining=Infinity,reserve=0,achieves}){
  const candidates=consistent(family,record);
  const unpaid=probes.filter(q=>q.available!==false&&!record.some(t=>q.input===t.input)&&cost(q)+reserve<=remaining);
  const advice=valueOfTests({hypotheses:candidates,targets,probes:unpaid,remaining,reserve,
    observe:(row,q)=>row.survey[q.input],achieves:(row,k,i)=>{
      const y=row.task[k];
      if(known(y))return achieves(y,i,k);
    }});
  return {candidates,unpaid,...advice};
}
// If a choice is tied, retain the whole set. A deterministic caller can
// supply an independent order (for instance the least costly path).
export function deliberate(family,options,ask,{strategy='value',limit=Infinity,restored}={}){
  const record=[];
  let paid=0,initial,queries=0,halted=false;
  while(true){
    const remaining=(options.remaining??Infinity)-paid;
    const r=consultation(family,{...options,record,remaining});
    initial??=r.classes;
    const q=strategy==='first'?r.unpaid[0]:strategy==='value'?r.best?.probe:undefined;
    if(halted||!q||record.length>=limit||!r.candidates.length)
      return {initial,queries,paid,record,classes:r.classes,choices:r.base.calls};
    const observed=ask(q.input);
    paid+=cost(q);queries++;
    record.push({input:q.input,observed});
    if(restored&&!restored(q.input))halted=true;
  }
}
