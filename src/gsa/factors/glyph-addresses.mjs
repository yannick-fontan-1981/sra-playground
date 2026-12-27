// Infer correspondences between labels on signs and quantities in a
// separate display. A pigment to the left of an equation need not name
// the quantity with the same pigment. A hypothesis has to satisfy both
// the observed support and a shared system of effect equations.
import {EffectBasis} from './effect-basis.mjs';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sorted=xs=>xs.slice().sort((a,b)=>a-b);
const unique=xs=>xs.length&&xs.every(Number.isSafeInteger)&&new Set(xs).size===xs.length;
const finite=x=>Number.isSafeInteger(x);

export function solutions(labels,targets,observations,{limit=128,nodes=8192}={}){
  if(!unique(labels)||!unique(targets)||labels.length!==targets.length||
     !Number.isSafeInteger(limit)||limit<1||!Number.isSafeInteger(nodes)||nodes<1)return;
  const candidates=labels.map(()=>new Set(targets));
  for(const row of observations){
    // A categorical observation can delimit the set of responsive
    // signs without giving a numeric magnitude, including a rejection.
    if(row.constraint){
      const {target,possible}=row.constraint;
      if(!targets.includes(target)||!Array.isArray(possible)||
         possible.some(t=>!labels.includes(t))||row.terms||row.delta)return;
      for(const [i,k]of labels.entries())if(!possible.includes(k))candidates[i].delete(target);
      continue;
    }
    const {terms,delta}=row;
    if(!(terms instanceof Map)||!(delta instanceof Map)||!equal(sorted([...delta.keys()]),sorted(targets))||
      [...terms].some(([k,ns])=>!labels.includes(k)||!Array.isArray(ns)||ns.some(t=>typeof t!=='string'||!t.length)))return;
    for(const [channel,n]of delta){
      if(!finite(n))return;
      // A changed quantity needs an active source. A zero need not:
      // distinct members may compensate each other in the same turn.
      if(n)for(const [i,ink]of labels.entries())
        if(!terms.get(ink)?.length)candidates[i].delete(channel);
    }
  }
  const order=candidates.map((_,i)=>i).sort((a,b)=>candidates[a].size-candidates[b].size);
  const answers=[],map=new Map(),taken=new Set();
  let truncated=false,examined=0,conflicted=0;
  function visit(j){
    if(++examined>nodes){truncated=true;return}
    if(j===order.length){
      const basis=new EffectBasis();
      for(const {terms,delta,source}of observations)for(const [ink,names]of terms??[]){
        const target=map.get(ink),v=delta.get(target);
        if(!names.length)continue;
        if(basis.observe(names,v,{source,ink,target})==='contradiction'){
          conflicted++;return;
        }
      }
      if(answers.length>=limit){truncated=true;return}
      answers.push({links:labels.map(k=>[k,map.get(k)]),basis});
      return;
    }
    const i=order[j];
    for(const channel of candidates[i]){
      if(taken.has(channel))continue;
      map.set(labels[i],channel);taken.add(channel);
      visit(j+1);
      taken.delete(channel);map.delete(labels[i]);
      if(truncated)return;
    }
  }
  visit(0);
  return {answers,examined,conflicted,truncated,decided:!truncated&&answers.length===1};
}
export class Associations{
  constructor(labels,targets,options){
    this.labels=sorted(labels);this.targets=sorted(targets);
    this.options=options;
    this.rows=[];
    this.result=solutions(this.labels,this.targets,[],options);
    if(!this.result)throw Error('invalid label or quantity set');
  }
  accepts(labels,targets){
    return equal(this.labels,sorted(labels))&&equal(this.targets,sorted(targets));
  }
  learn(rows){
    if(!rows.length)return;
    const all=this.rows.concat(rows);
    const after=solutions(this.labels,this.targets,all,this.options);
    if(!after)return;
    const before=this.result;
    this.result=after;
    this.rows=all;
    return {before:before.truncated?null:before.answers.length,after:after.truncated?null:after.answers.length,
      equations:rows.length,contradictions:after.conflicted,matched:after.decided,links:this.binding(),
      impossible:!after.truncated&&!after.answers.length};
  }
  binding(){if(this.result.decided)return this.result.answers[0].links}
  candidates(){return this.result.truncated?[]:this.result.answers}
}
