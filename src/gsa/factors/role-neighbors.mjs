// Two signatures may keep their input/output types and change one
// endpoint. A decision method needs only comparable alternatives.
// A transformation itself must still support the observed conventions.
import {convention,ports} from './relation-signatures.mjs';
import {encoded} from './collections.mjs';

export function signature({from,to,formula}){
  return {from,to,...convention(formula)};
}
function compatible(domain,key){
  return domain==null||domain===key||Array.isArray(domain)&&domain.includes(key);
}
// The caller supplies the evidence it actually has. Neither a game
// identifier nor the hidden method or formula is a retrieval key.
export function neighbors({from,to,input,output},prior,{edits=1,compose=false,
  portable=false,paired=false}={}){
  if(!ports.includes(from)||!ports.includes(to))throw Error('Missing typed endpoint');
  const distinct=new Map(),match=new Map(),strategies=new Map();
  const retain=(table,key,p)=>{
    let xs=table.get(key);
    if(!xs)table.set(key,xs=[]);
    xs.push(p);
  };
  for(const {from:a,to:b,formula,method}of prior){
    const {input:i,output:o}=convention(formula);
    const exact=compatible(input,i)&&compatible(output,o);
    if(!portable&&!exact)continue;
    const n=Number(a!==from)+Number(b!==to);
    if(n>edits)continue;
    const id=encoded([a,b,formula,method]);
    if(distinct.has(id))continue;
    const p={from:a,to:b,formula,method,exact,n};
    distinct.set(id,p);
    if(exact)retain(match,formula,p);
    retain(strategies,method,p);
  }
  const models=[...match.keys()].sort(),principles=[...strategies.keys()].sort();
  const proposals=[];
  for(const formula of models)for(const method of principles){
    let best=Infinity,witnesses=[];
    for(const a of match.get(formula))for(const b of strategies.get(method)){
      if(!compose&&a!==b)continue;
      if(paired&&!(a.from===from||b.from===from))continue;
      if(paired&&!(a.to===to||b.to===to))continue;
      const cost=a===b?a.n:a.n+b.n+1+Number(!b.exact);
      if(cost>best)continue;
      if(cost<best){best=cost;witnesses=[]}
      witnesses.push(a===b?[a]:[a,b]);
    }
    if(witnesses.length)proposals.push({formula,method,edits:best,witnesses});
  }
  proposals.sort((a,b)=>a.edits-b.edits);
  return {models,principles,proposals};
}
