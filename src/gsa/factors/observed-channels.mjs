// A projection may return the same answer for several distinct observed
// states. Keep the local sequence, then try to make the next use of that
// state a function of its history. A period remains an assumption.
import {recurrence,residue} from './cyclic-controls.mjs';
import {encoded} from './collections.mjs';

export function differenceOf(before,after){
  const delta=[];
  for(const [k,v] of before)if(after.has(k)&&after.get(k)!==v)delta.push(k);
  return delta;
}

// An instantaneous reading, or even an isolated repeated reading, need
// not identify a process. Repetition of an oriented transition gives a
// stronger candidate. Require distinct states and at least one return.
export function inferOrbit(observations){
  if(observations.length<4)return;
  const last=observations.length-1;
  const keys=observations.map(encoded);
  const advance=i=>i+1<last?{witness:i,next:i+1}:undefined;
  const cycle=recurrence(0,advance,{limit:last,identify:i=>encoded([keys[i],keys[i+1]])});
  if(!cycle||cycle.period<2)return;
  const result={transient:cycle.transient,period:cycle.period};
  for(let i=cycle.transient+cycle.period;i<=last;i++){
    if(keys[i]!==keys[residue(result,i)])return;
  }
  const states=observations.slice(0,cycle.transient+cycle.period);
  const overlap=states.length-new Set(states.map(encoded)).size;
  return {...result,states,overlap,index:residue(result,last)};
}

export class EvidenceSeries{
  constructor(input,first){
    this.input=input;this.readings=[first];this.changed=new Set();
  }
  append(values){
    const previous=this.readings.at(-1),delta=differenceOf(previous,values);
    if(!delta.length)return {status:'stationary'};
    for(const id of delta)this.changed.add(id);
    this.readings.push(values);
    const ids=[...this.changed];
    if(this.readings.some(obs=>ids.some(k=>!obs.has(k))))return {status:'unreadable'};
    const orbit=inferOrbit(this.readings.map(x=>ids.map(k=>x.get(k))));
    if(!orbit)return {status:'open',amount:delta.length};
    const channel={input:this.input,ids,...orbit};
    return {status:'periodic',channel,amount:delta.length};
  }
}
export function successor(channel,at=channel.index){
  return residue(channel,at+1);
}
export function agrees(channel,values,at=channel.index){
  let hits=0;
  for(const [j,k]of channel.ids.entries()){
    if(!values.has(k))continue;
    if(values.get(k)!==channel.states[at][j])return false;
    hits++;
  }
  return hits?true:null;
}

// Lower categorical processes into the very same set and permission
// calculus used for Boolean effects. No product table for independent
// phases is materialised. Shared writers need their own joint model.
export function conditioned(problem,channels,admit,accept,register){
  const incoming=new Map();
  const transitions=(problem.transitions??[]).map(t=>{
    const edge={...t,avoid:[...t.avoid??[]]};
    if(!incoming.has(t.to))incoming.set(t.to,[]);
    incoming.get(t.to).push(edge);
    return edge;
  });
  const sites=problem.sites.map(t=>({...t,avoid:[...t.avoid??[]]}));
  const byId=new Map(sites.map(t=>[t.id,t]));
  const assigned=new Set(),facts=[...problem.facts??[]],inputs=[...problem.inputs??[]];
  for(const c of channels){
    const edges=c.moves??c.states.map((_,i)=>({from:i,to:successor(c,i),input:c.input}));
    const assignedInputs=new Set(edges.map(e=>e.input));
    if(inputs.some(t=>assignedInputs.has(t.input))||transitions.some(t=>assignedInputs.has(t.input)))return;
    const flags=c.states.map(()=>Symbol('observed condition'));
    if(!flags[c.index])throw Error('Unknown condition');
    if(c.states.some(row=>row.length!==c.ids.length||row.some(x=>x==null)))return;
    if(register)register.set(c,flags);
    facts.push(flags[c.index]);
    for(const [j,k]of c.ids.entries()){
      if(assigned.has(k))return;
      assigned.add(k);
      const point=byId.get(k);
      if(!point)continue;
      for(const [i,row]of c.states.entries()){
        if(!admit(row[j],k))point.avoid.push(flags[i]);
        if(accept)for(const e of incoming.get(k)??[])if(!accept(row[j],e))e.avoid.push(flags[i]);
      }
    }
    const used=new Map();
    for(const {input,from,to}of edges){
      if(!flags[from]||!flags[to]||input==null||from===to)return;
      if(!used.has(input))used.set(input,new Set());
      if(used.get(input).has(from))return;
      used.get(input).add(from);
      inputs.push({input,need:[flags[from]],drop:[flags[from]],add:[flags[to]]});
    }
  }
  return {...problem,sites,facts,inputs,transitions};
}
