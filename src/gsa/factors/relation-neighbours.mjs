// Typed one-edit neighbourhoods. A quantity has neighbours, an anonymous
// symbol has peers, an index refers to a slot, a sequence has an order.
// These constructors propose possibilities. None asserts that a rule
// learned in one universe is a law of another.
import {convention} from './relation-signatures.mjs';
import {indices,sorted,distinct,encoded} from './collections.mjs';

const atom=next=>function*(x){for(const v of next(x))if(v!==x)yield v};
const integer=atom(v=>[v-1,v+1,0]);
const positive=atom(v=>[Math.max(1,v-1),v+1,1]);
const nonnegative=atom(v=>[Math.max(0,v-1),v+1,0]);
const price=atom(v=>v==null?[0,1]:[v+1,Math.max(0,v-1),null]);
const constant=values=>atom(()=>values);
const numbers=x=>Number.isSafeInteger(x)?[x]:
  x&&typeof x==='object'?Object.values(x).flatMap(numbers):[];
const without=(xs,i)=>xs.slice(0,i).concat(xs.slice(i+1));
const from=(xs,i,v)=>xs.map((x,j)=>i===j?v:x);
const exchange=(xs,i,j)=>from(from(xs,i,xs[j]),j,xs[i]);
const unique=items=>[...new Map([...items].map(t=>[encoded(t),t])).values()];

function tuple(edit,{permutation=false}={}){
  return function*(values){
    for(const [i,x]of values.entries()){
      for(const y of edit(x))yield from(values,i,y);
      if(permutation)for(let j=0;j<i;j++)yield exchange(values,i,j);
    }
  };
}
function sequence(edit){
  return function*(values){
    yield* tuple(edit,{permutation:true})(values);
    for(const [i,x]of values.entries()){
      yield without(values,i);
      yield values.slice(0,i).concat([x],values.slice(i));
    }
  };
}
function subset(labels,{bag=false}={}){
  return function*(values){
    for(const [i,x]of values.entries()){
      yield without(values,i);
      if(bag)yield sorted(values.concat(x));
      for(const y of labels)if(x!==y&&(bag||!values.includes(y)))yield sorted(from(values,i,y));
    }
    for(const y of labels)if(!values.includes(y))yield sorted(values.concat(y));
  };
}
function fields(parts,defaults={}){
  return function*(item){
    for(const [k,edit]of Object.entries(parts)){
      if(!Object.hasOwn(item,k)&&!Object.hasOwn(defaults,k))continue;
      const value=Object.hasOwn(item,k)?item[k]:defaults[k];
      for(const y of edit(value))yield {...item,[k]:y};
    }
  };
}
const flag=atom(v=>[!v]);
const defined=xs=>xs.filter(Number.isSafeInteger);
function domain(kind,samples,anchor){
  const {values,law}=anchor,{input}=convention(kind);
  const limit=indices(values.length);
  const labels=distinct(samples.flatMap(t=>t.values));
  const names=Object.keys(law);
  const local=keys=>distinct(labels.concat(...samples.flatMap(t=>keys.map(k=>numbers(t.law[k])))));
  let alphabet;
  if(kind==='cover')alphabet=indices(law.prices.length);
  else if(kind==='partition')alphabet=indices(law.tuples.length);
  else if(kind==='shield')alphabet=indices(law.replies.length);
  else if(kind==='exchange'||input==='quantity')alphabet=labels;
  else if(kind==='update')alphabet=distinct(labels.concat(...samples.map(t=>
    t.law.edits.flatMap(e=>defined([e.ifValue,e.put])))));
  else alphabet=local(names);
  const symbol=constant(alphabet),set=subset(alphabet),slot=constant(limit);
  const edge=tuple(symbol),edges=sequence(edge);
  const event=fields({needs:set,forbid:set,add:set,remove:set,stop:flag,required:flag},
    {needs:[],forbid:[],add:[],remove:[],stop:false,required:false});
  const rules={
    projection:fields({matrix:tuple(tuple(integer)),bias:tuple(integer)},{bias:law.matrix?.map(()=>0)}),
    balance:fields({changes:sequence(tuple(integer)),lower:tuple(integer),upper:tuple(integer)}),
    visible:fields({layers:sequence(tuple(constant([null,...alphabet])))}),
    path:fields({edges,targets:set}),
    reach:fields({edges,blocked:set,excludeOrigin:flag},{blocked:[],excludeOrigin:false}),
    phase:fields({period:tuple(positive),step:tuple(integer),elapsed:nonnegative,bounce:flag},{elapsed:1,bounce:false}),
    order:fields({events:sequence(event)}),
    retention:fields({steps:sequence(fields({keep:set,acquire:set},{acquire:[]}))}),
    count:fields({classes:tuple(set)}),
    partition:fields({tuples:tuple(tuple(constant(distinct(numbers(law.tuples)))))}),
    intersection:fields({sets:sequence(set)}),
    collection:fields({sets:sequence(set)}),
    product:fields({constraints:sequence(sequence(set))}),
    difference:fields({add:set,remove:set},{add:[],remove:[]}),
    chain:fields({links:sequence(edges)}),
    occupancy:fields({proposed:tuple(symbol),blocked:set,merge:flag},{blocked:[],merge:false}),
    shield:fields({replies:tuple(sequence(subset(distinct(numbers(law.replies)))))}),
    exchange:fields({swaps:sequence(tuple(slot))}),
    cover:fields({prices:tuple(tuple(price))}),
    selection:fields({actions:sequence(symbol),exclusive:flag,toggle:flag},{exclusive:true,toggle:false}),
    update:fields({edits:sequence(fields({at:slot,ifValue:constant([null,...alphabet]),put:symbol}))}),
    closure:fields({rules:sequence(fields({needs:set,add:set},{needs:[],add:[]}))})
  };
  const inputs=input==='set'?set:input==='bag'?subset(alphabet,{bag:true}):
    tuple(input==='quantity'?integer:symbol,{permutation:true});
  return {inputs,laws:rules[kind]};
}

// Change a parameter of a relation with its anchor vocabulary held fixed.
// An example from a different anchor is not itself a one-step edit.
export function ruleEdits(kind,samples,j,law){
  return unique(domain(kind,samples,samples[j]).laws(law));
}

export function neighbours(kind,samples,j){
  const anchor=samples[j];
  const {inputs,laws}=domain(kind,samples,anchor);
  const {input}=convention(kind);
  const normalize=v=>input==='set'?sorted(distinct(v)):input==='bag'?sorted(v):v;
  const values=unique([anchor.values,...inputs(anchor.values),...samples.map(t=>t.values)].map(normalize));
  const rules=unique([anchor.law,...laws(anchor.law),...samples.map(t=>t.law)]);
  return {values,rules};
}

// Add one more change of circumstance without expanding the symbol
// vocabulary just because the changed example now contains a new value.
export function extendInputs(kind,samples,j,starts){
  const {inputs}=domain(kind,samples,samples[j]);
  const {input}=convention(kind);
  const normalize=v=>input==='set'?sorted(distinct(v)):input==='bag'?sorted(v):v;
  const existing=new Set(starts.map(encoded));
  const extra=new Map();
  for(const [i,x]of starts.entries())for(const y of inputs(x)){
    const values=normalize(y),key=encoded(values);
    if(!existing.has(key)&&!extra.has(key))extra.set(key,{i,values});
  }
  return [...extra.values()];
}
