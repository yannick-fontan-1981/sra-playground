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
  // Express a question as a measured offset plus any free quantities.
  // Returning an expression does not assign a value to a free variable.
  describe(names){
    if(!names.length)return;
    for(const k of names){
      const group=this.connected.get(k);
      if(group&&[...this.conflicts].some(t=>group.has(t)))return;
    }
    const row=this.reduce({terms:count(names),value:0,support:new Map()});
    if(!Number.isFinite(row.value))return;
    const check=count(names),proof=[];
    let offset=0;
    for(const [i,f]of row.support){
      const t=this.equations[i];
      for(const k of t.names)add(check,k,f);
      offset-=f*t.value;
      proof.push({source:t.source,weight:-f});
    }
    for(const [k,n]of row.terms)add(check,k,-n);
    if(check.size||!small(offset+row.value))return;
    return {offset:small(offset)?0:offset,free:[...row.terms],proof};
  }
  // Test a simultaneous assignment without adding it as an observation.
  // Separate single-coordinate tests miss constraints such as x+y=0.
  // Leave components with inconsistent evidence undecided.
  compatible(assignment){
    const extra=new EffectBasis();
    for(const [name,value]of assignment){
      if(!Number.isFinite(value))return;
      const group=this.connected.get(name);
      if(group&&[...this.conflicts].some(t=>group.has(t)))return;
      const local={terms:new Map([[name,1]]),value,support:new Map()};
      const row=extra.reduce(this.reduce(local));
      if(!Number.isFinite(row.value))return;
      if(!row.terms.size){
        if(!small(row.value))return false;
        continue;
      }
      const [key,factor]=row.terms.entries().next().value;
      const pivot={terms:new Map(),support:new Map(),value:0};
      adjust(pivot,row,1/factor);
      extra.pivots.set(key,pivot);
    }
    return true;
  }
  query(names){
    const law=this.describe(names);
    if(!law||law.free.length)return;
    return {value:law.offset,proof:law.proof};
  }
}
