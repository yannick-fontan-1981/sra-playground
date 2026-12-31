// Recognition operations only: no task label or earlier episode enters
// the proposal. Reuse the lattice and the relative description length
// of its correspondences. Do not import an existing game plan.
import {layouts} from '../../factors/lattice.mjs';
import {by,key} from '../../factors/scene.mjs';
import {partitions,regularities} from '../../factors/regularities.mjs';

const sequence=n=>Array.from({length:n},(_,i)=>i);
const modes='reasoning.induction.mode';

export function populations(scene){
  return layouts(scene).filter(z=>z.byHue.size>1&&z.byPattern.size===1&&
    z.cells.every(t=>t.t.rectangular)).map(z=>({
      points:z.cells.map(t=>t.p),sites:z.cells.map(t=>t.t.p),
      boxes:z.cells.map(t=>t.t.bbox),values:z.cells.map(t=>t.base)
    })).sort((a,b)=>b.sites.length-a.sites.length);
}

// Estimate alignment above chance from marginal frequencies. Indexing an
// offset only measures coincidences. It does not yet infer a target.
function shifts(field,axis,lookup,budget){
  const {points,values}=field;
  const size=1+Math.max(...points.map(p=>p[axis]))-Math.min(...points.map(p=>p[axis]));
  const chance=[...by(values,v=>v).values()].reduce((s,g)=>s+g.length**2,0)/values.length**2;
  const table=[];
  for(let delta=1;delta<=Math.floor(size/2);delta++){
    if(budget.tests<points.length)return;
    budget.tests-=points.length;
    let aligned=0,total=0;
    for(const [i,p]of points.entries()){
      const j=lookup.get(key(p.with(axis,p[axis]+delta)));
      if(j===undefined)continue;
      total++;
      if(values[i]===values[j])aligned++;
    }
    if(total&&aligned>chance*total)table.push({delta,evidence:(aligned-total*chance)/Math.sqrt(total)});
  }
  table.sort((a,b)=>b.evidence-a.evidence);
  return [...table.slice(0,2).map(t=>t.delta),size];
}

export function interpretations(field,budget,options={}){
  const {points}=field;
  if(points.length>budget.tests)return;
  const forms=options.noReflection?[]:partitions(points,{noPeriod:true,
    noClosureOfGroup:options.noComposition});
  if(!options.noTranslation){
    const lookup=new Map(points.map((p,i)=>[key(p),i]));
    const axes=[0,1].map(d=>shifts(field,d,lookup,budget));
    if(axes.some(x=>!x))return;
    for(const x of axes[0])for(const y of axes[1]){
      const groups=[...by(sequence(points.length),i=>key([points[i][0]%x,points[i][1]%y])).values()];
      if(groups.length>1&&groups.length<points.length)forms.push({operation:{repeat:[x,y]},groups});
    }
  }
  const distinct=[...by(forms,f=>JSON.stringify(f.groups)).values()].map(g=>g[0]);
  if(budget.tests<distinct.length*points.length)return;
  budget.tests-=distinct.length*points.length;
  return distinct;
}

function directMode(examples,outcomes){
  const result=[];
  for(const [i,rows]of by(sequence(examples.length),j=>examples[j])){
    const votes=[...by(rows,j=>outcomes[j])].sort((a,b)=>b[1].length-a[1].length);
    const [label,support]=votes[0];
    const margin=support.length-(votes[1]?.[1]?.length??0);
    if(margin)result.push([i,label,margin]);
  }
  return result;
}

function instantiate(field,hypothesis,groups,q){
  const {values}=field;
  const examples=[],outcomes=[];
  for(const [g,ids]of groups.entries())for(const i of ids){
    if(hypothesis.except.includes(values[i]))continue;
    examples.push(g);
    outcomes.push(values[i]);
  }
  const facts=q?q.ask(modes,{[modes+'#examples']:examples,[modes+'#outcomes']:outcomes},
    'shared-outcome').value:directMode(examples,outcomes);
  if(!facts||facts.length!==groups.length)return;
  const target=values.slice(),strength=[];
  for(const [g,label,margin]of facts)for(const i of groups[g]){
    target[i]=label;
    strength[i]=margin;
  }
  const discrepancies=sequence(values.length).filter(i=>values[i]!==target[i]);
  if(discrepancies.length===0)return;
  // A relation with only one predicted value does not distinguish
  // repairing a pattern from erasing non-dominant marks.
  if(new Set(target).size<2)return;
  return {target,strength,discrepancies,operation:hypothesis.operation,
    cost:hypothesis.bits,excluded:hypothesis.except};
}

export function reconstruct(field,options,q,budget){
  const forms=interpretations(field,budget,options);
  if(!forms)return {lack:'alignment-limit'};
  if(!forms.length)return {lack:'no-correspondence'};
  const available=options.capacity??32;
  // Reserve four alternative effects, one comparison on return, and
  // at least one induction. Never rank more alternatives than can fit.
  if(forms.length+6>available)return {lack:'branch-limit'};
  const fits=regularities(field.values,forms,{noMask:options.noOcclusion});
  const alternatives=[];
  let guesses=0;
  for(const f of fits){
    if(f.bits<=0||alternatives.length>=3||guesses>=Math.min(5,available-forms.length-5))break;
    if(f.missing)continue;
    if(alternatives.length&&f.bits<alternatives[0].cost-1)break;
    const form=forms.find(v=>v.operation===f.operation);
    guesses++;
    const hypothesis=instantiate(field,f,form.groups,q);
    if(!hypothesis)continue;
    if(alternatives.some(t=>t.target.every((v,i)=>hypothesis.target[i]===v)))continue;
    alternatives.push(hypothesis);
  }
  return {considered:forms.length,guesses,alternatives,scored:fits.length,
    ...(!alternatives.length&&{lack:'no-explanatory-target'})};
}

export function inspectFields(scene,budget,q,options={}){
  if(!budget.investigations)return {lack:'exhausted-investigations'};
  budget.investigations--;
  const collection=populations(scene);
  if(!collection.length)return {lack:'no-comparable-places'};
  const field=collection[0];
  const result=reconstruct(field,options,q,budget);
  return {...result,field,otherFrames:collection.length-1};
}
