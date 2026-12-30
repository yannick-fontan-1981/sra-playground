// A change in participation is a change in the law of a command.
// Measure the original input, return to the same relation, change one
// possible cause, then repeat the very same input. Conditions and object
// identities are explicit. A co-movement alone is not an attachment law.
import {isolate,verify} from './inquiry-methods.mjs';

const equal=(predicted,observed)=>verify({predicted,observed})===true;
const stable=(a,b)=>equal(a.subject,b.subject)&&equal(a.other,b.other)&&
  equal(a.relation,b.relation);
export function changeInParticipation(trial){
  const {untreated,intervention,treated}=trial;
  if(!untreated||!intervention||!treated)return {status:'incomplete'};
  const a=untreated.before,b=untreated.after,c=intervention.before,
    d=intervention.after,e=treated.before,f=treated.after;
  if(![a,b,c,d,e,f].every(t=>t&&t.subject!=null&&t.other!=null&&t.relation!=null&&t.reading!=null)||
    ![untreated,intervention,treated].every(t=>t.input!=null))return {status:'incomplete'};
  if(!stable(a,c)||!stable(c,d)||!stable(d,e)||!equal(c.reading,a.reading)||
    !equal(d.reading,e.reading)||!equal(untreated.input,treated.input)||
    equal(intervention.input,treated.input))return {status:'unmatched'};
  if(verify({predicted:c.reading,observed:d.reading})!==false)return {status:'unobserved'};
  const factors=[a,e].map(x=>[x.subject,x.other,x.relation, x.reading]);
  const pairs=isolate({cases:[{factors:factors[0],observed:b.other},
    {factors:factors[1],observed:f.other}]});
  if(!pairs.length||!equal(b.subject,f.subject)||equal(a.subject,b.subject))return {status:'unmatched'};
  if(!pairs[0].changed)return {status:'same'};
  const retained=equal(a.other,b.other),released=equal(e.other,f.other);
  return {status:'changed',enabled:retained&&!released,disabled:!retained&&released,
    factor:pairs[0].factor,input:untreated.input,intervention:intervention.input,
    before:a.reading,after:e.reading,first:b.other,second:f.other};
}

// Substitute the same displacement into a new state. A missing inverse
// is a possible assignment, restricted to the one unassigned slot.
export function inverseSlot(inputs,moves,opposite){
  const unassigned=inputs.filter(k=>!moves.has(k));
  const reversed=[];
  for(const delta of moves.values()){
    const reverse=opposite(delta);
    if(![...moves.values()].some(v=>equal(v,reverse))&&!reversed.some(v=>equal(v,reverse)))reversed.push(reverse);
  }
  if(unassigned.length===1&&reversed.length===1)return {input:unassigned[0],predicted:reversed[0]};
}
