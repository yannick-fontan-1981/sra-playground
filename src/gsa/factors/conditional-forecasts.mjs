// Distinguish inventing a new scope from selecting, inverting, or
// remembering a single rule. Every row is an input, every column a law.
import {anticipate} from './scoped-forecast.mjs';
import {compact} from './conditioned-role.mjs';
const majority=(values,fallback=false)=>{
  const n=values.filter(Boolean).length;
  return 2*n===values.length?fallback:2*n>values.length;
};
function best(errors,prior){
  const min=Math.min(...errors.map(t=>t.errors));
  const methods=errors.filter(t=>t.errors===min);
  return {answer:majority(methods.map(t=>t.answer),prior),min,n:methods.length};
}
export function reconsider(rows,j,signals,{depth=2,limit=512}={}){
  const query=rows[j],n=query?.length;
  const columns=rows.filter((_,i)=>i!==j);
  if(!n||!columns.length||columns.length!==signals.length||
    rows.some(r=>r.length!==n||r.some(t=>typeof t!=='boolean'))||signals.some(t=>typeof t!=='boolean'))throw Error('Incomplete belief matrix');
  const prior=majority(query),conflict=signals.some(t=>t!==signals[0]);
  const sub=columns.map((r,i)=>({answer:signals[i],errors:r.reduce((s,x,k)=>s+Number(query[k]!==x),0)}));
  const direct=query.map((answer,i)=>({answer,errors:columns.reduce((s,row,k)=>s+Number(row[i]!==signals[k]),0)}));
  const either=direct.concat(direct.map(({answer,errors})=>({answer:!answer,errors:columns.length-errors})));
  const single=best(direct,prior),flipped=best(either,prior),nearest=best(sub,prior);
  const choices={prior,local:majority(signals,prior),nearest:nearest.answer,recall:!nearest.min?nearest.answer:prior,
    model:single.answer,inverse:flipped.answer};
  const fields=compact(rows),held=fields[j];
  const history=fields.filter((_,i)=>i!==j).map((features,i)=>({features,answer:signals[i]}));
  const fit=anticipate(history,held,{depth,limit});
  const resolved=fit.decision==='predict';
  choices.revise=resolved?fit.answer:prior;
  choices.conflict=conflict?choices.revise:prior;
  choices.compose=resolved?fit.answer:single.answer;
  choices.novelRule=conflict&&flipped.min>0?choices.revise:prior;
  return {choices,independent:!!nearest.min,conflict,explained:!single.min,symmetric:!flipped.min,
    status:fit.status,decision:fit.decision,resolved,paired:fit.rules.length>0&&fit.rules.every(r=>r.length>1)};
}
export function signature(rows,j,observed){
  const decisions=rows.map(r=>r.map(Number).join(''));
  const q=decisions.splice(j,1)[0];
  return q+'|'+decisions.map((t,i)=>t+'/'+Number(observed[i])).sort().join(',');
}
