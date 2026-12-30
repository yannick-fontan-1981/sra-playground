// Separating families for two fixed, valid JSON laws over integer words.
// Equality is about derive's current output only, never about the cost,
// intermediate state, parameter changes, or interruption by another law.
import {derive} from './finite-relations.mjs';
import {distinct,indices,sameEncoding} from './collections.mjs';
const sets=new Set(['reach','order','retention','intersection','product','difference',
  'chain','collection','shield','selection','closure']);
function constants(t,names){
  if(Number.isSafeInteger(t))names.add(t);
  else if(t&&typeof t==='object')for(const x of Object.values(t))constants(x,names);
}
function extend(names,n){
  let i=0;
  while(n){if(!names.has(i)){names.add(i);n--}i++}
}
function powerset(names){
  let out=[[]];
  for(const k of names)out=out.concat(out.map(xs=>[...xs,k]));
  return out;
}
export function separatingInputs(f,laws,{maxNames=10,maxWidth=64}={}){
  if(laws.length!==2||!Number.isSafeInteger(maxNames)||maxNames<0||maxNames>16||
    !Number.isSafeInteger(maxWidth)||maxWidth<0||maxWidth>1024)return;
  const seen=new Set();
  if(f==='shield'||f==='partition'){
    const n=Math.max(...laws.map(h=>(h.replies??h.tuples).length));
    if(n>maxNames)return;
    for(const x of indices(n))seen.add(x);
  }else constants(laws,seen);
  if(seen.size>maxNames)return;
  // Only selection tests cardinality > 1. Two outsiders suffice there.
  extend(seen,f==='selection'?2:1);
  const names=[...seen];
  if(sets.has(f))return {kind:'set',names,inputs:powerset(names)};
  if(f==='partition'){
    // The observation is the canonical labelling by first occurrence.
    // Singleton definedness and pairwise equality determine every word.
    const inputs=[[],...names.map(x=>[x]),...names.flatMap((x,i)=>names.slice(i+1).map(y=>[x,y]))];
    return {kind:'classes',names,inputs};
  }
  if(f==='path')return {kind:'pointwise',names,inputs:[[],...names.map(x=>[x])]};
  if(f==='visible'||f==='update'){
    const cuts=f==='visible'?laws.flatMap(h=>h.layers.map(t=>t.length)):
      laws.flatMap(h=>h.edits.map(t=>t.at)).filter(x=>Number.isInteger(x)&&x>=0);
    if(cuts.some(x=>x>=maxWidth))return;
    // At any readable width, output coordinate i depends only on input i.
    // Additional coordinates past the last update are all identities.
    const widths=distinct([0,1,...cuts.flatMap(x=>[x,x+1])]);
    const inputs=[[],...widths.filter(Boolean).flatMap(w=>names.map(x=>Array(w).fill(x)))];
    return {kind:'coordinate',names,inputs};
  }
}
export function compareReadout(f,laws,limits){
  const basis=separatingInputs(f,laws,limits);
  if(!basis)return {status:'unknown',size:0};
  let contrast,domain,comparable=0;
  for(const x of basis.inputs){
    const [l,r]=laws.map(h=>derive(f,x,h));
    if(l&&r){
      comparable++;
      if(!sameEncoding(l,r))contrast??={x,l,r};
    }else if(l||r)domain??={x,l:l??null,r:r??null};
  }
  const status=contrast?'different':domain?'domain':comparable?'equal':'unreadable';
  return {status,kind:basis.kind,size:basis.inputs.length,comparable,contrast,domain};
}
