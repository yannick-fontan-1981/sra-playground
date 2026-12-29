// Transport a finite relation to a different unit, longer edges or a
// population of parallel copies. A valid transport commutes with the
// relation. The examiner checks this independently of the cause proposed
// for a change of state or of law.
import {derive} from './finite-relations.mjs';
import {indices,sameEncoding as same} from './collections.mjs';

const quantities=new Set(['projection','balance','phase','count']);
const repeated=new Set(['visible','partition','exchange','update']);
export function enlarge(formula,sample,n){
  if(!Number.isSafeInteger(n)||n<1||n>32||!sample?.law||!Array.isArray(sample.values))
    throw Error('Bad expansion');
  const {values,law:r}=sample,slots=indices(n);
  const scale=x=>n*x,multiply=xs=>xs.map(scale);
  const copies=xs=>xs.flatMap(x=>slots.map(()=>x));
  const group=xs=>xs.flatMap(x=>slots.map(j=>n*x+j));
  const runs=edges=>edges.flatMap(([u,v])=>slots.map(j=>[n*u+j,n*v+j]));
  const mapKeys=(item,names,f)=>Object.fromEntries(Object.entries(item).map(([k,v])=>
    [k,names.includes(k)&&v!=null?f(v):v]));
  const comparePrice=x=>x==null?null:scale(x);
  const laws=rows=>rows.map(t=>mapKeys(t,['needs','forbid','add','remove'],group));
  const out=(v,law)=>({values:v,law});
  switch(formula){
    case 'projection':return out(multiply(values),mapKeys(r,['bias'],multiply));
    case 'balance':return out(multiply(values),{...mapKeys(r,['lower','upper'],multiply),
      changes:r.changes.map(multiply)});
    case 'phase':return out(multiply(values),{...r,step:multiply(r.step),
      period:r.period.map(x=>r.bounce?(x-1)*n+1:scale(x))});
    case 'visible':return out(copies(values),{layers:r.layers.map(copies)});
    case 'count':return out(copies(values),r);
    case 'partition':return out(copies(values),r);
    case 'cover':return out(values,{prices:r.prices.map(xs=>xs.map(comparePrice))});
    case 'path':{
      // Preserve distinct parallel arcs. Internal nodes never become
      // legal start or end labels, even when labels are negative.
      const base=Math.max(0,...r.edges.flat(),...r.targets);
      let id=base*n;
      const edges=[];
      for(const [from,to] of r.edges){
        let u=scale(from);
        for(let j=1;j<n;j++){
          do{id++}while(id%n===0);
          edges.push([u,id]);u=id;
        }
        edges.push([u,scale(to)]);
      }
      return out(multiply(values),{edges,targets:multiply(r.targets)});
    }
    case 'reach':return out(group(values),{...mapKeys(r,['blocked'],group),edges:runs(r.edges)});
    case 'order':return out(group(values),{events:laws(r.events)});
    case 'closure':return out(group(values),{rules:laws(r.rules)});
    case 'retention':return out(group(values),{steps:r.steps.map(t=>mapKeys(t,['keep','acquire'],group))});
    case 'intersection':
    case 'collection':return out(group(values),{sets:r.sets.map(group)});
    case 'difference':return out(group(values),mapKeys(r,['add','remove'],group));
    case 'product':return out(group(values),{constraints:r.constraints.map(t=>t.map(group))});
    case 'chain':return out(group(values),{links:r.links.map(runs)});
    case 'occupancy':return out(group(values),mapKeys(r,['blocked','proposed'],group));
    case 'shield':return out(group(values),{replies:r.replies.flatMap(xs=>
      slots.map(j=>xs.map(t=>t.map(x=>n*x+j))))});
    case 'selection':
      // An exclusive role cannot be split into n simultaneous roles.
      return out(multiply(values),{...r,actions:multiply(r.actions)});
    case 'exchange':return out(copies(values),{swaps:runs(r.swaps)});
    case 'update':return out(copies(values),{edits:r.edits.flatMap(t=>
      slots.map(j=>({...t,at:n*t.at+j})))});
    default:throw Error('No transport for relation');
  }
}

export function transportOutcome(formula,values,n){
  if(!Number.isSafeInteger(n)||n<1||n>32||!Array.isArray(values))throw Error('Invalid outcome');
  if(formula==='cover'||formula==='path')return values.map(x=>x===-1?-1:n*x);
  if(formula==='selection'||quantities.has(formula))return values.map(x=>n*x);
  if(repeated.has(formula))return values.flatMap(x=>indices(n).map(()=>x));
  return values.flatMap(x=>indices(n).map(j=>n*x+j));
}

export function bindRelation(formula,samples,n=1){
  if(samples?.length!==2)throw Error('Two comparison worlds required');
  const [a,b]=samples.map(t=>enlarge(formula,t,n));
  const state=!same(a.values,b.values),rule=!same(a.law,b.law);
  if(state===rule)throw Error('Expected exactly one independent factor');
  const variable=state?'values':'law',constant=state?'law':'values';
  function apply(setting){
    if(setting!==0&&setting!==1)return;
    const intervention={[constant]:a[constant],[variable]:(setting?b:a)[variable]};
    return derive(formula,intervention.values,intervention.law);
  }
  return {variable,constant,n,formula,apply,controls:[a,b]};
}
