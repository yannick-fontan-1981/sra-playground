// A token can be a control, a visible marker or an operation. Which
// one instantiates the role required by the current plan? A competing
// constant response can explain a single displacement just as well.
import {family,specialize,reassign,contrastPlans,experiment} from './plan-contrast.mjs';
import {verify} from './inquiry-methods.mjs';

const same=(a,b)=>verify({predicted:a,observed:b})===true;
export function vocabulary(path,tokens,roles){
  if(!tokens.length||tokens.length!==roles.length||new Set(tokens).size!==tokens.length)
    throw Error('Expected a finite vocabulary');
  const slots=tokens.map((_,i)=>'argument'+i);
  const parent=family(path,Object.fromEntries(slots.map((k,i)=>[k,roles[i]])));
  const {children,truncated}=reassign(parent,slots,roles);
  if(truncated)return;
  const byInput=new Map(tokens.map((k,j)=>[k,slots[j]]));
  const constant=roles.map(r=>specialize(parent,Object.fromEntries(slots.map(k=>[k,r]))));
  return {path:parent.path,parent,tokens:[...tokens],roles:[...roles],children,constant,byInput};
}

export function roleExperiment(schema,record,seek,choices,budget={}){
  if(!schema||!schema.roles.some(v=>same(v,seek)))return;
  const {children,constant,byInput,tokens}=schema;
  if(record.concat(choices).some(q=>!byInput.has(q.input)))throw Error('Unknown input');
  const binding=(h,k)=>h.bindings[byInput.get(k)];
  // A role can be tested through another public observable. Several
  // roles may cast the same prediction (two moves against a barrier).
  const project=(h,k,context)=>context?.forecast?context.forecast(binding(h,k)):binding(h,k);
  const space=contrastPlans({children:children.concat(constant),record,choices,
    recommend:h=>{
      const options=tokens.filter(t=>same(binding(h,t),seek));
      // Spontaneous motion recommends withholding the transfer. This
      // is an explicit rival decision, not a missing prediction.
      return options.length===1?['apply',options[0]]:['withhold'];
    },forecast:project});
  const evidence=record.filter(t=>t.observed!=null);
  const spontaneous=space.worlds.some(t=>t.members.some(m=>constant.includes(m.child)));
  const supported=!!space.worlds.length&&!spontaneous&&new Set(evidence.map(t=>t.input)).size>1;
  const key=supported&&space.unanimous&&space.agreed[0]==='apply'?space.agreed[1]:undefined;
  const next=experiment(space,budget);
  return {path:schema.path,key,supported,
    implied:key!=null&&!evidence.some(t=>t.input===key),
    compatible:space.worlds.reduce((n,w)=>n+w.members.length,0),
    contradicted:space.rejected.length,distinct:space.worlds.length,
    constant:spontaneous,
    ...(next&&{next:{...next,choice:next.choice.input}})};
}
