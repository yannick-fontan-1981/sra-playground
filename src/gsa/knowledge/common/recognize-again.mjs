// The loss of a way to act does not erase the evidence for an independent
// role. Require an occurrence now. The present appearance may differ from
// the one associated with success. Do not silently overwrite that evidence.
import {acceptToken} from './role-token.mjs';
import {canonical} from './knowledge.mjs';

export function recognizeAgain(evidence,areas,cost){
  if(!evidence.length)return {status:'no-stable-evidence'};
  if(!cost.available||!cost.assess(1,evidence.length))return {status:'capacity'};
  const marks=new Map();
  for(const v of evidence){
    const t=acceptToken(v);
    if(marks.has(t.pattern))return {status:'competing-evidence'};
    marks.set(t.pattern,t);
  }
  let seen=0,match;
  for(const g of areas){
    if(!cost.assess(0,g.cells.length))return {status:'capacity'};
    for(const c of g.cells){
      seen++;
      if(!marks.has(c.pattern))continue;
      const v=acceptToken({pattern:c.pattern,inks:c.inks,base:c.base});
      const at=canonical(c.source);
      if(match&&(match.at!==at||canonical(match.v)!==canonical(v)))
        return {status:'ambiguous'};
      match={at,v};
    }
  }
  if(!match)return {status:'absent',seen};
  const visible=match.v,earlier=marks.get(visible.pattern);
  if(!cost.assess(0,1+visible.inks.length))return {status:'capacity'};
  const contrast={base:earlier.base!==visible.base,
    channels:visible.inks.flatMap((v,i)=>v!==earlier.inks[i]?[i]:[])};
  return {status:'present',seen,earlier,visible,contrast};
}
