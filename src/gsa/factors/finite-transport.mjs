// Changes of units and notation for finite relations. The change of
// reference is specified by the caller. Discovering it from observations
// is a different task. Cardinalities, ordinals and identifiers have
// distinct transformation laws.
import {sorted} from './collections.mjs';
const setOutputs=['reach','order','retention','intersection','product','difference','chain','collection',
  'shield','selection','closure'];
const mapItems=(x,f)=>Array.isArray(x)?x.map(t=>mapItems(t,f)):Number.isSafeInteger(x)?f(x):x;
const convert=(src,keys,f)=>Object.fromEntries(Object.entries(src).map(([k,v])=>
  [k,keys.includes(k)?mapItems(v,f):v]));
const identity=x=>x;

export function transport(kind,{values,law},{unit=1,offset=0,orientation=1}={}){
  if(!Number.isSafeInteger(unit)||unit<1||unit>64||!Number.isSafeInteger(offset)||
    ![1,-1].includes(orientation))throw Error('Unsupported coordinate map');
  const name=x=>offset+orientation*x;
  const enlarge=x=>unit*x;
  let args=values.map(name),config=law,out=name;
  switch(kind){
    case 'projection':{
      const a=unit*orientation;
      args=values.map(x=>a*x+offset);
      config={...law,bias:law.matrix.map((row,i)=>
        a*(law.bias?.[i]??0)+offset*(1-row.reduce((s,w)=>s+w,0)))};
      out=x=>a*x+offset;break;
    }
    case 'balance':{
      const amount=x=>offset+unit*x;
      args=values.map(amount);config=convert(law,['upper','lower'],amount);
      config.changes=mapItems(law.changes,enlarge);out=amount;break;
    }
    case 'phase':{
      // Zero is the boundary of a reflecting phase, not a free origin.
      config={...law,period:law.period.map(t=>law.bounce?unit*(t-1)+1:unit*t),step:law.step.map(enlarge)};
      args=values.map(enlarge);out=enlarge;break;
    }
    case 'path':{
      // Subdivision preserves directed reachability and multiplies
      // hop count. A disconnected node keeps its sentinel.
      let fresh=Math.max(0,...args,...law.edges.flat().map(name),...law.targets.map(name));
      const edges=[];
      for(const [u,v] of law.edges){
        let prior=name(u);
        for(let j=1;j<unit;j++){edges.push([prior,++fresh]);prior=fresh}
        edges.push([prior,name(v)]);
      }
      config={...law,edges,targets:law.targets.map(name)};
      out=v=>v===-1?-1:enlarge(v);break;
    }
    case 'visible':config=convert(law,['layers'],name);break;
    case 'reach':config=convert(law,['edges','blocked'],name);break;
    case 'order':case 'closure':{
      const key=kind==='order'?'events':'rules';
      config={...law,[key]:law[key].map(row=>convert(row,['needs','forbid','add','remove'],name))};break;
    }
    case 'retention':config={...law,steps:law.steps.map(t=>convert(t,['keep','acquire'],name))};break;
    case 'count':{
      config=convert(law,['classes'],name);
      args=args.flatMap(v=>Array(unit).fill(v));out=enlarge;break;
    }
    case 'partition':case 'cover':case 'shield':{
      // A lookup key may be renamed independently of the record.
      const field={partition:'tuples',cover:'prices',shield:'replies'}[kind];
      const apply=kind==='cover'?enlarge:name;
      config={...law,[field]:Object.fromEntries(Object.entries(law[field]).map(([i,row])=>
        [name(Number(i)),mapItems(row,apply)]))};
      if(kind==='partition')out=identity;
      if(kind==='cover')out=v=>v===-1?-1:enlarge(v);
      break;
    }
    case 'intersection':case 'collection':config=convert(law,['sets'],name);break;
    case 'product':config=convert(law,['constraints'],name);break;
    case 'difference':config=convert(law,['remove','add'],name);break;
    case 'chain':config=convert(law,['links'],name);break;
    case 'occupancy':config=convert(law,['proposed','blocked'],name);break;
    case 'exchange':break; // indices are slots, not labels
    case 'selection':config=convert(law,['actions'],name);break;
    case 'update':config={...law,edits:law.edits.map(t=>convert(t,['ifValue','put'],name))};break;
    default:throw Error('Missing transport');
  }
  return {values:args,law:config,encode:v=>{
    const encoded=v.map(out);
    return setOutputs.includes(kind)?sorted(encoded):encoded;
  }};
}

// Product of independent copies. Absence of a copy, an empty result
// and an unobserved result must be distinguishable. Never distribute
// over a shared resource without explicitly testing for interference.
export function independent(entries,apply){
  const seen=new Set(),results=[];
  for(const {scope,input} of entries){
    if(scope==null||seen.has(scope))return;
    seen.add(scope);
    const output=apply(input);
    if(output==null)return;
    results.push({scope,output});
  }
  return results;
}
