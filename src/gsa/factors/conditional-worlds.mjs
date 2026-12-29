// A condition switches between two *typed* consequences of one relation.
// Inputs are observable tests. Bit positions have meaning only inside a
// binding. A rule carries a full truth table, never a game or a frame.
import {methods} from './inquiry-methods.mjs';

export function conditions(width=6){
  if(!Number.isInteger(width)||width<2||width>10)throw RangeError('condition width');
  const size=2**width,seen=new Set(),worlds=[];
  for(let a=0;a<width;a++)for(let b=a+1;b<width;b++)for(let op=0;op<16;op++){
    const output=new Uint8Array(size);
    for(let x=0;x<size;x++)output[x]=op>>((x>>a&1)+2*(x>>b&1))&1;
    const key=output.join('');
    if(seen.has(key))continue;
    seen.add(key);
    const factors=[];
    if((op^(op>>1))&5)factors.push(a);
    if((op^(op>>2))&3)factors.push(b);
    worlds.push({a,b,op,factors,output});
  }
  return worlds;
}
const catalog=conditions();
export const contexts=Object.freeze(Array.from({length:64},(_,x)=>x));
export const worlds=Object.freeze(catalog);
export function encodeContext(tests){
  if(tests.length!==6||tests.some(v=>typeof v!=='boolean'))return;
  return tests.reduce((v,b,j)=>v+Number(b)*2**j,0);
}
export const answer=(law,x)=>Number.isInteger(x)&&x>=0?law.output[x]:undefined;

// The relation and its two bindings need no definition of a native
// victory. Unknown, contradictory and impossible observations are distinct.
export class ConditionalWorlds{
  constructor(hypotheses=worlds){
    this.hypotheses=hypotheses;this.records=new Map();
  }
  learn(x,y){
    if((y!==0&&y!==1)||!contexts.includes(x))return;
    if(this.records.get(x)===y)return 0;
    const size=this.hypotheses.length;
    this.hypotheses=this.hypotheses.filter(h=>h.output[x]===y);
    this.records.set(x,y);
    return size-this.hypotheses.length;
  }
  predict(x){
    const n=this.hypotheses.length;
    if(!n||!contexts.includes(x))return;
    let yes=0;
    for(const h of this.hypotheses)yes+=h.output[x];
    return {n,yes,probability:yes/n,known:yes===0||yes===n,split:yes*(n-yes)*2/(n*n)};
  }
  // The best intervention distinguishes *different futures*, not
  // syntactically different rules. Keep a reserve for using the answer.
  probe(choices,remaining=Infinity){
    const n=this.hypotheses.length;
    if(n<2)return;
    let best;
    for(const c of choices){
      const {context:x,cost=1,reserve=0}=c;
      if(cost<1||reserve<0||cost+reserve>remaining||this.records.has(x))continue;
      const belief=this.predict(x);
      if(!belief?.split)continue;
      const worst=Math.max(belief.yes,n-belief.yes),value=belief.split/cost;
      if(!best||value>best.value||value===best.value&&worst<best.worst)
        best={choice:c,value,cost,worst,belief};
    }
    return best;
  }
  // Merge actions only if no remaining world distinguishes them.
  // Keep the cheapest path and retain ties for further investigation.
  classify(choices,remaining=Infinity){
    const groups=new Map();
    if(!this.hypotheses.length)return [];
    for(const t of choices){
      const {context:x,cost=1,reserve=0}=t;
      if(!contexts.includes(x)||cost<1||reserve<0||cost+reserve>remaining)continue;
      const key=this.hypotheses.map(h=>h.output[x]).join('');
      let group=groups.get(key);
      if(!group)groups.set(key,group={key,choice:t,cost,alternatives:[]});
      else if(cost<group.cost){
        group.alternatives.push(group.choice);group.choice=t;group.cost=cost;
      }else group.alternatives.push(t);
    }
    return [...groups.values()];
  }
}

// Pool support for the live setting where equivalent abstractions can
// sometimes lead to different images. Keep measured contradictions,
// avoid the certainty of a noiseless model, and never learn from a
// prediction about an action that was not taken.
export class ConditionalEvidence{
  constructor(){
    this.errors=new Uint32Array(worlds.length);this.best=0;this.count=0;
    this.samples=new Uint32Array(contexts.length);this.changed=new Uint32Array(contexts.length);
    this.cache=new Map();
  }
  observe(x,y){
    if(!contexts.includes(x)||(y!==0&&y!==1))return;
    this.cache.clear();this.count++;this.samples[x]++;this.changed[x]+=y;
    let best=Infinity;
    for(let i=0;i<worlds.length;i++){
      const miss=this.errors[i]+Number(worlds[i].output[x]!==y);
      this.errors[i]=miss;
      if(miss<best)best=miss;
    }
    this.best=best;
  }
  forecast(x){
    if(!contexts.includes(x))return;
    if(this.cache.has(x))return this.cache.get(x);
    let n=0,yes=0,leaders=0;
    for(let i=0;i<worlds.length;i++){
      const gap=this.errors[i]-this.best;
      if(gap>4)continue;
      const h=worlds[i];
      const weight=(.25**gap)/(2**h.factors.length);
      if(!gap)leaders++;
      n+=weight;yes+=weight*h.output[x];
    }
    const learned=yes/n,samples=this.samples[x],changed=this.changed[x];
    const reliability=this.count/(this.count+3)*(1-2*this.best/Math.max(1,this.count));
    const probability=(1+2*reliability*(learned-.5)+changed)/(samples+2);
    const prediction={probability,samples,changed,leaders,reliability,
      information:2*learned*(1-learned)/(1+samples)};
    this.cache.set(x,prediction);
    return prediction;
  }
}

export function discriminate(space,choices,remaining){
  if(!space.hypotheses.length)return;
  const request=methods.probe({choices:choices.filter(t=>contexts.includes(t.context)),
    hypotheses:space.hypotheses,project:(h,c)=>answer(h,c.context),remaining});
  return request?.choice;
}
