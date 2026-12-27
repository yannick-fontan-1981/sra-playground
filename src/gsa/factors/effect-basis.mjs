// Combine observations of sets of triggers. A prediction is allowed if
// the *queried sum* is determined, even if a particular attribution is
// still ambiguous. Preserve the combination of experimental witnesses.
const small=n=>Math.abs(n)<1e-9;
function add(row,k,v){
  const n=(row.get(k)??0)+v;
  if(small(n))row.delete(k);else row.set(k,n);
}
function adjust(row,b,f){
  for(const [k,v]of b.terms)add(row.terms,k,f*v);
  for(const [k,v]of b.support)add(row.support,k,f*v);
  row.value+=f*b.value;
}
function count(names){
  const terms=new Map();
  for(const k of names)add(terms,k,1);
  return terms;
}

export class EffectBasis{
  constructor(){
    this.equations=[];
    this.pivots=new Map();
    this.conflicts=new Set();
    this.connected=new Map();
  }
  reduce(row){
    for(const [k,b]of this.pivots){
      const v=row.terms.get(k);
      if(v!=null)adjust(row,b,-v);
    }
    return row;
  }
  observe(names,value,source){
    if(!names.length||!Number.isFinite(value))return;
    const i=this.equations.length;
    this.equations.push({names,value,source});
    const cluster=new Set(names);
    for(const k of names)for(const x of this.connected.get(k)??[])cluster.add(x);
    for(const k of cluster)this.connected.set(k,cluster);
    const row=this.reduce({terms:count(names),value,support:new Map([[i,1]])});
    if(!row.terms.size){
      if(!small(row.value)){
        this.conflicts.add(names[0]);
        return 'contradiction';
      }
      return 'replication';
    }
    const [key,coefficient]=row.terms.entries().next().value;
    const pivot={terms:new Map(),support:new Map(),value:0};
    adjust(pivot,row,1/coefficient);
    this.pivots.set(key,pivot);
    return 'independent';
  }
  query(names){
    if(!names.length)return;
    for(const k of names){
      const cluster=this.connected.get(k);
      if(!cluster||[...this.conflicts].some(v=>cluster.has(v)))return;
    }
    const row=this.reduce({terms:count(names),value:0,support:new Map()});
    if(row.terms.size||!Number.isFinite(row.value))return;
    // Reconstruct the original query. An ill-conditioned cancellation
    // must not silently select a target.
    const check=count(names),proof=[];
    let value=0;
    for(const [i,factor]of row.support){
      const t=this.equations[i];
      for(const k of t.names)add(check,k,factor);
      value-=factor*t.value;
      proof.push({source:t.source,weight:-factor});
    }
    if(check.size||!small(value+row.value))return;
    return {value:small(value)?0:value,proof};
  }
}
