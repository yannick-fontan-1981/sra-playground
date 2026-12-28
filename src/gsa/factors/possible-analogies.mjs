// A priori analogy. A and B already support the same law and the same
// way to examine it. Ask whether another use of A can also apply to B.
// No observations or concrete operators are fabricated. The prediction
// carries its premises, an alternative and the missing obligations.
import {typed} from './prior-possibilities.mjs';
import {distinct} from './collections.mjs';

const name=q=>[q.from,q.to,q.formula,q.method].join('/');
const pair=(x,y)=>x+'>'+y;
const order=(x,y)=>x<y?-1:x>y?1:0;
export function catalogue(rows){
  const unique=new Map(rows.map(q=>[name(q),q]));
  return [...unique.values()].sort((a,b)=>order(name(a),name(b))).map(contract=>{
    const [x,y]=typed(contract);
    return {x,y,contract,law:name(contract)};
  });
}
// Unbounded transitive reachability within the FINITE graph, including
// genuine cycles. The identity is not inserted as an implicit transition.
export function paths(entries){
  const edges=new Map(),reachable=new Map();
  for(const {x,y} of entries){
    if(!edges.has(x))edges.set(x,new Set());
    edges.get(x).add(y);
  }
  for(const [x,next] of edges){
    const known=new Set(next);
    for(const y of known)for(const z of edges.get(y)??[])known.add(z);
    reachable.set(x,known);
  }
  return reachable;
}
const disjoint=(a,b)=>a.every(x=>!b.includes(x));
export function supportedTwice(proofs){
  for(const [j,t] of proofs.entries())for(let i=0;i<j;i++)if(disjoint(t,proofs[i]))return [i,j];
  return null;
}
// Only the input or only the output may change. No silent conversions
// between items of different sorts. No second use of a conjecture as
// evidence for its own invention.
export function transfer(contracts,{inverse=false}={}){
  const known=catalogue(contracts);
  const ends=new Set(known.map(t=>pair(t.x,t.y)));
  const reachable=paths(known);
  const observed=new Set(known.map(t=>t.law));
  const candidates=new Map();
  const left=inverse?'to':'from',right=inverse?'from':'to';
  for(const a of known)for(const b of known){
    const l=a.contract,r=b.contract;
    if(l[left]===r[left]||l[right]!==r[right]||l.formula!==r.formula||l.method!==r.method)continue;
    for(const c of known){
      const s=c.contract;
      if(s[left]!==l[left]||(inverse?c.x===a.x:c.y===a.y))continue;
      const t={...s,[left]:r[left]};
      const [x,y]=typed(t),law=name(t);
      // The two shared premises may use a different representation
      // of the role than the transfer. Require one consistent sort.
      if(inverse?c.y!==a.y||b.y!==y:c.x!==a.x||b.x!==x)continue;
      if(observed.has(law))continue;
      if(!candidates.has(law))candidates.set(law,{x,y,contract:t,law,
        newEdge:!ends.has(pair(x,y)),disconnected:!reachable.get(x)?.has(y),
        changed:left,proofs:[],status:'possible'});
      const triple=inverse?[c.law,a.law,b.law]:[a.law,b.law,c.law];
      candidates.get(law).proofs.push(triple);
    }
  }
  return [...candidates.values()].sort((a,b)=>order(a.law,b.law)).map(c=>({
    ...c,disjoint:supportedTwice(c.proofs),
    outstanding:['same functional role','compatible carrier and time','causal effect','utility of the investigation']
  }));
}
export function statistics(candidates){
  const count=group=>({claims:group.length,ends:distinct(group.map(t=>pair(t.x,t.y))).length,
    proofs:group.reduce((num,t)=>num+t.proofs.length,0),twoDisjoint:group.filter(t=>t.disjoint).length});
  return {all:count(candidates),missing:count(candidates.filter(t=>t.newEdge)),
    unreachable:count(candidates.filter(t=>t.disconnected))};
}
