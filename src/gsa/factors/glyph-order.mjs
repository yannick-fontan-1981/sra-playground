// Test the exchange of two distinguishable operands. A response may stay
// attached to the addressed quantities (invariant), move with argument
// positions (covariant), or disappear when the order is no longer legal.
// No comparison is licensed by observations from two different contexts.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=Number.isSafeInteger;
const clean=t=>Array.isArray(t)&&t.every(int);
const key=t=>JSON.stringify(t);
const compare=(a,b)=>a-b;
const bag=t=>key(t.slice().sort(compare));
function vector(v){
  if(!Array.isArray(v))return;
  const map=new Map();
  for(const t of v){
    if(!clean(t)||t.length!==2)return;
    const [k,n]=t;
    map.set(k,(map.get(k)??0)+n);
    if(!int(map.get(k)))return;
  }
  return [...map].filter(([,v])=>v!==0).sort(([a],[b])=>a-b);
}
export function exchange(operands,other){
  if(!clean(operands)||!clean(other)||operands.length!==other.length)return;
  const changed=operands.flatMap((q,i)=>other[i]!==q?[i]:[]);
  if(changed.length!==2)return;
  const [i,j]=changed,[a,b]=[operands[i],operands[j]];
  if(other[i]!==b||other[j]!==a)return;
  // A renaming must not also move a third occurrence.
  const unique=operands.filter(t=>t===a||t===b).length===2;
  return {i,j,a,b,unique};
}
function record(effect){
  const {acted,changes}=effect??{};
  const values=vector(changes);
  if(typeof acted!=='boolean'||!values||!acted&&values.length)return;
  return {acted,changes:values};
}
export function alternatives(operands,other,effect){
  const ex=exchange(operands,other),base=record(effect);
  if(!ex?.unique||!base?.acted)return;
  const relabel=t=>t===ex.a?ex.b:t===ex.b?ex.a:t;
  const target=base.changes.map(([k,n])=>[relabel(k),n]);
  return {same:base,roles:{acted:true,changes:vector(target)},blocked:{acted:false,changes:[]}};
}

// A candidate turns into a prediction only when evidence on other
// operand sets justifies it. Replicas of one pair cannot strengthen it.
export class Exchanges{
  constructor(){
    this.rules=new Map();
  }
  describe(base,order){
    if(!base||base.context==null)return;
    const {symbol,args,effect}=base;
    if(typeof symbol!=='string'||!symbol.length)return;
    const options=alternatives(args,order,effect);
    if(!options)return;
    const {i,j}=exchange(args,order);
    const family=key([symbol,args.length,i,j]),pair=bag(args);
    const records=this.rules.get(family);
    const supports=[...(records?.keys()??[])].filter(k=>k!==pair);
    const allowed=Object.keys(options).filter(w=>supports.every(k=>records.get(k).possible.has(w)));
    // The same names in an earlier context may invalidate a rule.
    // They may not break a tie between rules trained on other names.
    const rival=records?.get(pair);
    const opposed=rival&&!allowed.some(w=>rival.possible.has(w));
    const variants=new Set(allowed.map(w=>key(options[w])));
    const valid=supports.length>0&&!opposed&&variants.size===1;
    return {family,pair,allowed,options,support:supports.map(k=>records.get(k).ref),
      samePair:records?.get(pair)?.ref,
      forecast:valid?options[allowed[0]]:undefined};
  }
  observe(base,other,ref){
    if(!base||!other||base.symbol!==other.symbol||base.context==null||
       !same(base.context,other.context)||ref==null)return;
    const q=this.describe(base,other.args),actual=record(other.effect);
    if(!q||!actual)return;
    const matches=Object.keys(q.options).filter(w=>same(q.options[w],actual));
    if(!this.rules.has(q.family))this.rules.set(q.family,new Map());
    const records=this.rules.get(q.family),prior=records.get(q.pair);
    const possible=new Set(matches.filter(w=>!prior||prior.possible.has(w)));
    const changed=!prior||possible.size<prior.possible.size;
    if(changed)records.set(q.pair,{possible,ref:prior?[prior.ref,ref]:ref});
    return {matches,changed,conflict:!q.allowed.some(w=>matches.includes(w))||possible.size===0,
      forecast:q.forecast,actual,verified:q.forecast&&same(q.forecast,actual)};
  }
}

// Local outcomes are indexed by the current environment and cleared on
// a change of task. Only the literal form and the tested permutation
// rule survive. The exchange law transports an *observed* action in the
// new context. It cannot import the quantities of an older observation.
export class OrderMemory{
  constructor(){
    this.laws=new Exchanges();
    this.retracted=new Set();
    this.boundary();
  }
  boundary(){this.local=new Map()}
  scope(symbol,args){return key([symbol,bag(args)])}
  measured(symbol,args){
    if(!clean(args))return;
    const seen=this.local.get(this.scope(symbol,args))?.get(key(args));
    if(seen&&!seen.conflict)return {ref:seen.ref,effect:seen.sample.effect};
  }
  suggest(symbol,args){
    if(this.retracted.has(symbol)||!clean(args)||args.length<2)return;
    const local=this.local.get(this.scope(symbol,args));
    if(!local||local.has(key(args)))return;
    const choices=[];
    for(const {sample,ref,conflict}of local.values()){
      if(conflict)return;
      const q=this.laws.describe(sample,args);
      if(!q?.forecast)continue;
      choices.push({ref,from:sample.args,allowed:q.allowed,support:q.support,forecast:q.forecast});
    }
    const first=choices[0];
    if(!first||choices.some(t=>!same(t.forecast,first.forecast)))return;
    return {symbol,args,forecast:first.forecast,sources:choices};
  }
  observe(sample,ref,proposal){
    const {symbol,args,context}=sample??{};
    const actual=record(sample?.effect);
    if(!actual||context==null||ref==null||typeof symbol!=='string'||!symbol||
       !clean(args)||args.length<2)return;
    const prediction=proposal===undefined?this.suggest(symbol,args):proposal;
    const refuted=agrees(prediction,actual)===false;
    if(refuted)this.retracted.add(symbol);
    const family=this.scope(symbol,args);
    if(!this.local.has(family))this.local.set(family,new Map());
    const local=this.local.get(family),prior=local.get(key(args)),contrasts=[];
    const row={symbol,args,context,effect:actual};
    for(const anchor of local.values()){
      const q=this.laws.observe(anchor.sample,row,[anchor.ref,ref]);
      if(q?.changed||q?.conflict)contrasts.push({from:anchor.ref,to:ref,matches:q.matches,conflict:q.conflict});
    }
    const conflict=!!prior&&(prior.conflict||!same(prior.sample.effect,actual));
    // Prefer the last measured position so two inverse presentations
    // within the next context can form a fresh matched contrast.
    local.set(key(args),{sample:row,ref,conflict});
    return {contrasts,conflict,refuted};
  }
}
export function altered(args,changes,acted=true){
  return record({acted,changes:args.map((k,i)=>[k,changes[i]])});
}
export function difference(inputs,from,to){
  const stock=new Map(from);
  if(stock.size!==from.length||new Map(to).size!==to.length||
     from.length!==to.length||to.some(([k])=>!stock.has(k)))return;
  return record({acted:true,changes:inputs.map(k=>[k,-1]).concat(to.map(([k,n])=>[k,n-stock.get(k)]))});
}
export function agrees(proposal,effect){
  const measured=record(effect);
  if(proposal&&measured)return same(proposal.forecast,measured);
}
