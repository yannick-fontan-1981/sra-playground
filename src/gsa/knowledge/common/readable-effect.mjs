// Acquire an applicability condition between ordered properties of a
// provider and a consumer. Neither the useful pair of properties nor
// the orientation, strictness or conjunction is stipulated here.
const dimension=4;
const validTerm=t=>Array.isArray(t)&&t.length===3&&t.every(Number.isSafeInteger)&&
  t[0]>=0&&t[0]<dimension&&t[1]>=0&&t[1]<dimension&&t[0]!==t[1]&&[0,1].includes(t[2]);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const exact=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&
  Object.keys(x).sort().join('/')===keys.split(' ').sort().join('/');
const applies=(t,v)=>t[2]?v[t[0]]<v[t[1]]:v[t[0]]<=v[t[1]];
export const emptyMemory=()=>({version:1,epochs:0,principle:null,scopes:[]});
export function validateMemory(m){
  if(!exact(m,'version epochs principle scopes')||m.version!==1||!int(m.epochs)||
     !Array.isArray(m.scopes)||m.scopes.length>3)throw Error('Malformed memory');
  const valid=law=>exact(law,'terms expected checks correct')&&
    Array.isArray(law.terms)&&law.terms.length>=1&&law.terms.length<=2&&
    law.terms.every(validTerm)&&typeof law.expected==='boolean'&&
    int(law.correct)&&int(law.checks)&&law.correct<=law.checks&&law.checks<=4096;
  if(m.principle!==null&&!valid(m.principle))throw Error('Invalid general condition');
  const modes=new Set();
  for(const entry of m.scopes){
    if(!exact(entry,'scheme law')||!valid(entry.law)||!['point','band','stream'].includes(entry.scheme)
       ||modes.has(entry.scheme))throw Error('Invalid scoped condition');
    modes.add(entry.scheme);
  }
  return m;
}
export function predict(rule,attributes,meter){
  if(!rule)return null;
  if(attributes.length!==dimension||!attributes.every(Number.isSafeInteger))throw Error('Not comparable');
  meter.debit({edges:dimension+rule.terms.length+1,tests:1});
  return rule.expected===rule.terms.every(t=>applies(t,attributes));
}

export function fitRelation(observations,meter){
  const rows=observations.filter(t=>t.paid&&typeof t.visible==='boolean');
  const n=rows.length;
  if(!n||n>64||rows.some(t=>t.attributes.length!==dimension||
    !t.attributes.every(Number.isSafeInteger)))return;
  const total=(1n<<BigInt(n))-1n;
  const bits=predicate=>rows.reduce((v,t)=>2n*v+BigInt(+predicate(t)),0n);
  meter.debit({edges:n*(2+dimension),tests:n});
  const yes=bits(t=>t.visible);
  if(!yes||yes===total)return;
  const atoms=[];
  // Generate one predicate per directed comparison. Filter invariant
  // predicates and reject all contradicted clauses before composing.
  for(let i=0;i<dimension;i++)for(let j=0;j<dimension;j++)if(i!==j)
    for(const k of [0,1]){
      meter.debit({branches:1,edges:n+3,search:1});
      const term=[i,j,k],set=bits(t=>applies(term,t.attributes));
      if(set&&set!==total)atoms.push({set,term});
    }
  const make=(terms,expected)=>({terms,expected,correct:0,checks:0});
  const single=atoms.filter(t=>t.set===yes).map(t=>make([t.term],true));
  if(single.length)return single.length===1?single[0]:undefined;
  const candidates=[];
  for(const expected of [true,false]){
    const wanted=expected?yes:total^yes;
    const covers=atoms.filter(t=>(t.set&wanted)===wanted);
    meter.debit({edges:atoms.length+covers.length**2});
    for(const [i,t]of covers.entries())for(const u of covers.slice(0,i)){
      if((t.set&u.set)!==wanted)continue;
      if(candidates.length===8)return;
      meter.debit({branches:1,edges:2,search:1});
      candidates.push(make([u.term,t.term],expected));
    }
  }
  // Apparent equivalence on a small prefix cannot authorise a guess.
  return candidates.length===1?candidates[0]:undefined;
}

export function considerReading(memory,scheme,measurements,meter,control={}){
  if(!measurements.length||measurements.length>6)throw Error('Unbounded offers');
  const law=control.localOnly?null:memory.principle;
  const scoped=control.parentOnly?undefined:memory.scopes.find(t=>t.scheme===scheme);
  const policy=scoped?.law??law;
  meter.debit({edges:memory.scopes.length+5*measurements.length,branches:measurements.length});
  const observations=measurements.map(m=>predict(policy,m,meter));
  // A forecast can change the order, never delete an opportunity.
  const candidate=observations.indexOf(true);
  const preferred=candidate<0?0:candidate;
  const choice=control.withheld?0:preferred;
  return {choice,preferred,observations,route:!policy?'open':scoped?'scoped':'parent'};
}
