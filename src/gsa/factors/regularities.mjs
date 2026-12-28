// A description of correspondences. Coordinates are ranks or lattice
// positions, values opaque symbols. All probabilities are invariant under
// renaming the symbols. No physical direction is privileged.
import {indices as range,modulo as mod} from './collections.mjs';
import {by,key} from './scene.mjs';
import {layouts} from './lattice.mjs';
import {orient} from './orbits.mjs';
import {proposeField,checkField} from './phase-classes.mjs';
const sum=(a,f)=>a.reduce((s,k)=>s+f(k),0);
const log=Math.log2;
export function partitions(points,options={}){
  if(points.length<3||points.some(p=>p.length!==2||p.some(x=>!Number.isSafeInteger(x))))return [];
  const left=Math.min(...points.map(p=>p[0])),top=Math.min(...points.map(p=>p[1]));
  const positions=points.map(([x,y])=>[x-left,y-top]);
  const w=Math.max(...positions.map(p=>p[0]))+1,h=Math.max(...positions.map(p=>p[1]))+1;
  const ids=range(points.length),seen=new Set(),plans=[];
  if(!w||!h||w*h>4096||new Set(positions.map(key)).size!==points.length)return plans;
  function offer(operation,identify){
    const groups=[...by(ids,i=>identify(...positions[i])).values()];
    if(groups.length<2||groups.length===ids.length)return;
    const mark=groups.map(g=>g.join()).join(';');
    if(seen.has(mark))return;
    seen.add(mark);
    plans.push({operation,groups});
  }
  if(!options.noPeriod){
    const periods=k=>[...range(Math.floor(k/2)).map(i=>i+1),k];
    for(const a of periods(w))for(const b of periods(h)){
      if(a*b>points.length)continue;
      offer({repeat:[a,b]},(x,y)=>x%a+a*(y%b));
    }
    for(const sign of [-1,1])for(let k=2;k<=Math.max(w,h);k++)
      offer({slope:sign,step:k},(x,y)=>mod(x+sign*y,k));
  }
  if(!options.noReflection){
    const field={a:w,b:h,tokens:range(w*h)};
    const generators=[];
    for(let d=1;d<8;d++){
      const proj=orient(field,d);
      if(proj.a!==w)continue;
      generators.push({d,map:proj.tokens});
    }
    const consider=generators.map(a=>[a]);
    if(!options.noClosureOfGroup)for(const [i,a] of generators.entries())
      for(const b of generators.slice(i+1))consider.push([a,b]);
    for(const maps of consider){
      offer({symmetry:maps.map(t=>t.d)},(x,y)=>{
        const orbit=new Set([x+y*w]);
        for(const z of orbit)for(const {map} of maps)orbit.add(map[z]);
        return Math.min(...orbit);
      });
    }
  }
  return plans;
}
function largest(values,group,except){
  const votes=new Map();
  for(const i of group){
    const c=values[i];
    if(c!=null&&!except?.has(c))votes.set(c,(votes.get(c)??0)+1);
  }
  const [winner,next]=[...votes].sort((a,b)=>b[1]-a[1]);
  if(winner&&winner[1]!==next?.[1])return winner;
}
function cost(n,k){
  let v=0;
  for(let i=1;i<=Math.min(k,n-k);i++)v+=log((n-i+1)/i);
  return v;
}
export function coverage(values,program,except){
  const counts=new Map();
  for(const c of values)if(c!=null&&!except?.has(c))counts.set(c,(counts.get(c)??0)+1);
  if(counts.size<2)return;
  const size=sum([...counts.values()],x=>x);
  const info=c=>log(size/counts.get(c));
  const proposals=Array(values.length).fill(null);
  let savings=0,errors=0,pairs=0,correct=0,missing=0;
  for(const group of program.groups){
    const winner=largest(values,group,except);
    if(winner){
      const [label,n]=winner;
      for(const i of group)if(values[i]==null||except?.has(values[i]))proposals[i]=label;
      correct+=n-1;savings+=info(label)*(n-1);
      if(n>1&&2*n>group.length)for(const i of group)if(values[i]!=null&&!except?.has(values[i])&&values[i]!==label)proposals[i]=label;
    }
    const known=group.filter(i=>values[i]!=null&&!except?.has(values[i])).length;
    if(known){
      pairs+=known-1;
      errors+=known-(winner?.[1]??1);
    }
    else missing+=group.length;
  }
  // An order score on a log scale, not a probability. Charge for
  // where disagreements occurred and for testing competing accounts.
  const bits=savings-cost(size,errors)-log(1+errors);
  return {operation:program.operation,bits,pairs,correct,errors,proposals,except:except?[...except]:[],missing};
}
export function regularities(values,programs,options={}){
  const freq=by(values.filter(v=>v!=null),v=>v);
  const scored=[];
  for(const program of programs){
    const masks=[null];
    if(!options.noMask&&freq.size>2){
      const unconfirmed=new Set(freq.keys());
      for(const group of program.groups){
        const winner=largest(values,group,null);
        if(winner&&winner[1]>1)unconfirmed.delete(winner[0]);
      }
      if(unconfirmed.size&&freq.size-unconfirmed.size>=2){
        const users=sum([...unconfirmed],k=>freq.get(k).length);
        if(users*2<values.length)masks.push(unconfirmed);
      }
    }
    for(const except of masks){
      const restricted=except?sum([...except],k=>freq.get(k).length):0;
      const tax=except?cost(freq.size,except.size)+log(1+restricted):0;
      const model=coverage(values,program,except);
      if(!model||!model.correct)continue;
      model.bits-=log(programs.length)+tax;
      scored.push(model);
    }
  }
  return scored.sort((a,b)=>b.bits-a.bits);
}
function recoveredField(points,values,options){
  const counts=options.phaseCounts;
  if(counts)counts.tried++;
  const candidate=proposeField(points,values,options);
  if(!candidate)return;
  const {best,other,models,attempted}=candidate;
  if(counts)counts.fitted++;
  const check=checkField(candidate,values);
  if(!check.supported){
    if(counts)counts.rejected++;
    return;
  }
  const {targets,confirmed,operation}=best;
  const errors=best.disagreements+check.missed.length;
  const count=values.filter(t=>t!=null).length;
  const bits=confirmed*log(new Set(targets).size)-cost(count,errors)-log(1+errors)-log(attempted);
  if(bits<=0||errors&&!options.restored)return;
  const proposals=targets.map((x,i)=>x===values[i]?null:x);
  if(!proposals.some(t=>t!=null))return;
  if(counts)counts.qualified++;
  const chosen={operation,bits,errors,proposals,except:[],missing:0,confirmed,aliases:best.aliases};
  return {targets,proof:{chosen,rival:other?.operation??null,tests:attempted,models,check}};
}

export function repairable(points,values,options={}){
  if(points.length!==values.length)return;
  if(options.phaseLaws&&!options.noPeriod){
    const primary=repairable(points,values,{...options,phaseLaws:false});
    return primary??recoveredField(points,values,options);
  }
  const programs=partitions(points,options);
  const all=regularities(values,programs,options);
  const chosen=all[0];
  if(!chosen||chosen.bits<=0||chosen.missing)return;
  if(chosen.errors&&(!options.restored||chosen.proposals.filter((v,i)=>v!=null&&values[i]!=null&&!chosen.except.includes(values[i])).length!==chosen.errors))return;
  const top=all.filter(t=>Math.abs(t.bits-chosen.bits)<1e-7);
  const targets=chosen.proposals;
  if(!targets.some(v=>v!=null)||top.some(t=>t.proposals.some((x,i)=>x!==targets[i])))return;
  return {targets:targets.map((u,i)=>u??values[i]),proof:{chosen,rival:all.find(t=>t.proposals.some((v,i)=>v!==targets[i]))??null,tests:all.length}};
}
// Propose a latent regular field and the exceptional edits that would
// generate the display. In a binary field a discrepancy specifies the
// other value completely. Do not pay for that symbol a second time.
// The cost is a relative description length, never a probability.
export function latentGoals(points,values,options={}){
  const size=points.length;
  if(size!==values.length||size<4||size>128||values.some(t=>t==null))return [];
  const alphabet=new Set(values);
  if(alphabet.size<2)return [];
  const plans=partitions(points,options);
  const targets=new Map();
  const bitsPerCell=log(alphabet.size);
  const examples=range(size);
  function add({groups,operation},tax){
    const ideal=values.slice();
    for(const group of groups){
      const mode=largest(values,group);
      if(!mode||2*mode[1]<=group.length)return;
      for(const i of group)ideal[i]=mode[0];
    }
    const errors=ideal.reduce((n,t,i)=>n+Number(t!==values[i]),0);
    if(!errors)return;
    const mask=cost(size,errors)+log(1+errors)+errors*log(alphabet.size-1);
    const bits=(size-groups.length)*bitsPerCell-mask-tax;
    if(bits<=0)return;
    const id=JSON.stringify(ideal);
    if((targets.get(id)?.proof.chosen.bits??0)>=bits)return;
    const proposals=ideal.map((v,i)=>values[i]===v?null:v);
    const chosen={operation,bits,errors,proposals,exceptionCost:mask,groups:groups.length,except:[],missing:0};
    targets.set(id,{targets:ideal,proof:{chosen,tests:plans.length+1,tentative:true}});
  }
  add({groups:[examples],operation:{constant:true}},log(size+1));
  for(const p of plans)add(p,log(plans.length+1));
  return [...targets.values()].sort((a,b)=>b.proof.chosen.bits-a.proof.chosen.bits);
}
function rivalFields(points,values,story,options){
  const unique=new Set(story?[JSON.stringify(story.targets)]:[]);
  const rivals=latentGoals(points,values,options);
  const trials=[];
  for(const r of rivals){
    const key=JSON.stringify(r.targets);
    if(unique.has(key))continue;
    unique.add(key);
    const previous=options.earlierGoal;
    const analogous=previous&&JSON.stringify(previous.operation)===JSON.stringify(r.proof.chosen.operation);
    if(analogous)r.proof.earlier=previous.ref;
    trials.push(r);
  }
  trials.sort((a,b)=>Number(!!b.proof.earlier)-Number(!!a.proof.earlier));
  return trials.slice(0,3);
}
export function implied(s,options={}){
  const items=[];
  for(const z of layouts(s)){
    if(z.byPattern.size>1||z.cells.some(c=>c.pattern)||z.byHue.size<2)continue;
    const points=z.cells.map(c=>c.p),values=z.cells.map(c=>c.base);
    const story=repairable(points,values,options.scopeRevision?{...options,restored:true}:options);
    const trials=story?[story]:[];
    if(options.rivalGoals)trials.push(...rivalFields(points,values,story,options));
    if(!trials.length)continue;
    const sites=z.cells.map(c=>c.t.bbox);
    for(const [j,test]of trials.entries()){
      const allowed=test.targets.map(k=>[k]);
      const source=story===test&&test.proof.chosen.errors?options.restored??null:null;
      const tentative=test.proof.chosen.errors&&!source;
      const ranked=options.rivalGoals?{alternative:j,candidates:trials.length}:{};
      items.push({model:{...test.proof,points,values,source,...ranked,...tentative&&{tentative:true}},sites,allowed});
    }
  }
  return items;
}
