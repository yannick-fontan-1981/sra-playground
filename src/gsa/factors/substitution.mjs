// A single relation can have an exact successor, act on an independent
// attribute, or extend by a change of coordinates. Do not manufacture a
// palette value if an example has no corresponding source.
import {form,changes,shapeChange,distinctForms as unique,palette as uniqueHues} from './orbits.mjs';
import {traceChange,difference,replace} from './variables.mjs';
export const effectId=(role,structure)=>role+'|'+structure;
const minimal=t=>({a:t.a,b:t.b,mass:t.mass,tokens:t.tokens.slice()});
const rotates=d=>[0,3,5,6].includes(d);
export function register(rule,before,after,ref){
  const sources=rule.examples??=new Map();
  const k=form(before)+'>'+form(after);
  if(!sources.has(k))sources.set(k,{before:minimal(before),after:minimal(after),first:ref});
  sources.get(k).last=ref;
}
export function substitute(rule,t,{rotate=true,mirror=false,recolor=true}={}){
  const hypotheses=[];
  if(!rule.examples)return hypotheses;
  const x=form(t);
  for(const {before,after,first,last} of rule.examples.values()){
    if(form(before)===x)continue;
    const map=changes(before,t);
    if(!map.length)continue;
    const original=uniqueHues(before);
    for(const op of map){
      if(!recolor&&op.palette.length||!rotate&&op.d||!mirror&&!rotates(op.d))continue;
      if(op.palette.length&&after.tokens.some(k=>k>=0&&!original.includes(k)))continue;
      const image=shapeChange(after,op);
      if(form(image)===x)continue;
      hypotheses.push({image,first,last,op});
    }
  }
  return hypotheses;
}
// Set-valued predictions preserve disagreements. Only singleton predictions
// may be treated as determined in a continuation.
export function derive(rule,t,options){
  const hypotheses=substitute(rule,t,options);
  return {values:unique(hypotheses.map(x=>x.image)),hypotheses};
}
function simplest(ops){
  const keep=ops.filter(t=>!t.d||!t.palette.length);
  return keep.length?keep:ops;
}
const id=op=>op.d+'/'+op.palette.map(t=>t.join('>')).sort().join(',');
export class Transformations {
  memory=new Map();
  add(key,before,after,ref){
    let rule=this.memory.get(key);
    if(!rule){
      rule={observed:new Map(),samples:0,acquired:0,rejected:0};
      this.memory.set(key,rule);
    }
    traceChange(rule,before,after);
    register(rule,before,after,ref);
    const trigger=form(before),image=form(after);
    let choices=rule.observed.get(trigger);
    if(!choices){choices=new Map();rule.observed.set(trigger,choices)}
    choices.set(image,after);
    const given=simplest(changes(before,after));
    const revealed=new Map(given.map(t=>[id(t),t]));
    if(!rule.possible)rule.possible=revealed;
    else for(const op of rule.possible.keys())if(!revealed.has(op))rule.possible.delete(op);
    rule.samples++;
    rule.last=ref;
    return rule;
  }
  predict(rule,t){
    const known=rule.observed.get(form(t));
    if(known)return [...known.values()];
    return [...new Map([...rule.possible.values()].map(op=>{
      const x=shapeChange(t,op);
      return [form(x),x];
    })).values()];
  }
}


// Compare which property is still missing, independently of the
// appearance of the source that may control it.
export const sameGeometry=(a,b)=>changes(a,b).some(t=>t.d===0);
export const congruent=(a,b)=>changes(a,b).some(t=>rotates(t.d));
export function inferRole(rule){
  if(rule?.mode&&rule.mode!=='other')return rule.mode;
  if(!rule)return;
  const observations=[...rule.examples.values()];
  const greatest=Math.max(...observations.map(t=>t.before.tokens.length));
  const main=observations.filter(t=>t.before.tokens.length===greatest);
  if(main.some(t=>!congruent(t.before,t.after)))return 'rewrite';
  if(main.some(t=>!sameGeometry(t.before,t.after)))return 'orient';
  return 'paint';
}
function carrierChange(x,target,mode){
  const paint=difference(x,target);
  if(mode==='paint')return paint?replace(x,paint):undefined;
  const template=paint?replace(target,[paint[1],paint[0]]):target;
  if(mode==='orient')return congruent(x,template)&&form(x)!==form(template)?template:undefined;
  // A component conserved at the same address can constrain the
  // orientation of a novel shape. Keep its position if possible.
  if(mode==='rewrite'){
    const anchors=uniqueHues(x).filter(v=>x.tokens.filter(y=>y===v).length===1&&
      template.tokens.filter(y=>y===v).length===1);
    if(anchors.length){
      for(const d of [0,3,5,6]){
        const y=shapeChange(template,{d,palette:[]});
        if(anchors.every(v=>x.tokens.indexOf(v)===y.tokens.indexOf(v)))return y;
      }
    }
    return template;
  }
}
export function deriveNext(memory,marker,x,target,options={},allowDetour=false){
  const {operator:rule,role}=marker;
  if(role==='paint'&&!difference(x,target))return;
  if(!allowDetour&&role==='orient'&&!congruent(x,target))return;
  if(!allowDetour&&role==='rewrite'&&congruent(x,target)&&marker.complement)return;
  if(rule){
    const known=rule.observed.get(form(x));
    if(known?.size===1)return {x:[...known.values()][0],choices:[...known.values()],method:'seen'};
    if(known?.size>1)return {choices:[...known.values()],unseen:true,method:'conflict'};
    if(role==='paint'){
      const change=difference(x,target);
      const hues=change&&rule.paint?.get(change[0]);
      if(hues?.size===1){
        const y=replace(x,[change[0],[...hues][0]]);
        return {x:y,choices:[y],method:'substitution'};
      }
    }else if(role==='orient'){
      const values=memory.predict(rule,x).filter(t=>form(t)!==form(x));
      if(values.length===1)return {x:values[0],choices:values,method:'symmetry'};
    }
    if(role==='rewrite'&&!options.noSubstitute){
      const result=derive(rule,x);
      if(result.values.length===1)return {x:result.values[0],choices:result.values,method:'analogy',
        related:[...new Set(result.hypotheses.map(t=>t.first))]};
    }
  }
  if(allowDetour)return;
  const y=carrierChange(x,target,role);
  if(!y||form(y)===form(x))return;
  return {x:y,choices:[],unseen:true,method:'test'};
}

// A useful operation for one demand can be a necessary detour for a
// different demand. Consult measured consequences before filtering by
// relevance. When only target-conditioned conjectures exist, do not
// choose between distinct predictions by looking at the desired answer.
export function jointEffect(memory,marker,x,targets,options={}){
  const known=marker.operator?.observed?.get(form(x));
  if(known?.size){
    if(known.size>1)return;
    const [current]=known.values();
    return {x:current,choices:[current],method:'seen'};
  }
  const results=targets.map(target=>deriveNext(memory,marker,x,target,options)).filter(t=>t?.x);
  const certain=results.filter(t=>!t.unseen);
  const viable=certain.length?certain:results;
  if(!viable.length||new Set(viable.map(t=>form(t.x))).size!==1)return;
  return viable[0];
}
