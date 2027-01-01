// A potential replacement is an operation on representations. Which
// information it must keep depends on the effects that a consumer uses.
// The available projections are intentionally public. Their applicability
// to this consumer is never a field of the object being described.
import {induceClasses,classify} from './descriptive-classes.mjs';

function renaming(row){
  const d=new Map();
  return row.map(t=>{
    if(!d.has(t))d.set(t,d.size);
    return d.get(t);
  });
}
const numeric=(a,b)=>a-b;
function describe(row){
  return {literal:row,order:renaming(row),bag:row.toSorted(numeric),
    extent:[row.length],support:[...new Set(row)].sort(numeric),
    final:[row.at(-1)],transitions:[row.reduce((s,v,i)=>s+Number(i>0&&v!==row[i-1]),0)]};
}
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function represent(row,bill){
  if(!Array.isArray(row)||!row.length||row.length>12||!row.every(Number.isSafeInteger))
    throw Error('Missing public sequence');
  bill.debit({edges:row.length*(14+2*Math.ceil(Math.log2(row.length)))+7});
  return describe(row);
}
export function compare(a,b,bill){
  const out={};
  let edges=0;
  for(const k of Object.keys(a)){
    out[k]=Number(same(a[k],b[k]));
    edges+=1+Math.max(a[k].length,b[k].length);
  }
  bill.debit({edges});
  return out;
}
function meter(bill){
  return {stats:{cuts:[]},spend(_,n=1,b=0){bill.debit({edges:n,branches:b});return true}};
}
const key=f=>f.law==='partition'?f.left[0]:JSON.stringify(f.conditions);
function ordinaryFit(records,bill){
  const support=[];
  for(const k of Object.keys(records[0].fields)){
    bill.debit({edges:records.length*2});
    if(records.every(r=>r.fields[k]===r.label))
      support.push({law:'partition',table:[[0,0],[1,1]],left:[k]});
  }
  return {support};
}
export function discover(past,bill,options={}){
  if(past.length<3||past.length>8)throw Error('Outside the episode');
  const records=[];
  for(let i=1;i<past.length;i++)for(const a of past.slice(0,i)){
    const b=past[i];
    bill.debit({tests:1,edges:2});
    records.push({fields:compare(a.rep,b.rep,bill),label:Number(a.visible===b.visible)});
  }
  const model=options.enumerated?ordinaryFit(records,bill):
    induceClasses(records,meter(bill),{noComparison:true});
  // Keep an unaccounted effect open. New counterexamples may remove a
  // hypothesis, never manufacture permission to treat it as established.
  const laws=model?.support??[];
  if(!laws.length||laws.length>10)return;
  bill.debit({edges:laws.length*3});
  return {rules:laws.map(key),tests:records.length,
    compare(fields){
      if(options.enumerated){
        bill.debit({edges:laws.length});
        return laws.map(law=>fields[law.left[0]]);
      }
      return laws.map(law=>classify({support:[law]},fields,meter(bill))?.label??null);
    }};
}

// Only external responses to actual reads are appended. A guess, a
// rejected proposal, or a prediction of an unchosen branch never is.
export function record(raw,bill){
  if(!Number.isSafeInteger(raw.visible))throw Error('Unobserved outcome');
  const rep=represent(raw.row,bill);
  return {rep,visible:raw.visible};
}
