// A response may depend on only a few properties of a situation.
// Induce separate, possibly partial, functions for each consequence.
// Prefer the shortest descriptions supported by repeated experiments.
// Equal descriptions are rivals. A tie never licenses a new value.
// No claim of causality follows just from a compact description.
import {distinct,encoded} from './collections.mjs';

const atom=x=>typeof x==='boolean'||typeof x==='string'||Number.isFinite(x);
const present=(facts,k)=>Object.hasOwn(facts,k)&&atom(facts[k]);
const project=(keys,facts)=>encoded(keys.map(k=>facts[k]));
function* subsets(keys,n,start=0,path=[]){
  if(!n){yield path;return}
  for(let i=start;i<=keys.length-n;i++)yield* subsets(keys,n-1,i+1,[...path,keys[i]]);
}
function table(rows,keys){
  const cells=new Map();
  for(const {facts,value,ref} of rows){
    const hash=project(keys,facts),previous=cells.get(hash);
    if(previous){
      if(previous.value!==value)return {conflict:[previous.refs[0],ref]};
      previous.refs.push(ref);
    }else cells.set(hash,{value,refs:[ref]});
  }
  return {cells};
}
function explain(rows,keys){
  return keys.map(k=>{
    const {conflict}=table(rows,keys.filter(j=>j!==k));
    return {omit:k,conflict};
  });
}
export function induceResponse(rows,{width=3,repeats=2,limit=512,constant=false}={}){
  if(![width,repeats,limit].every(Number.isSafeInteger)||width<0||repeats<1||limit<1)
    throw Error('Invalid induction budget');
  const refs=new Set(),experiments=new Map();
  for(const {facts,value,ref,experiment=ref} of rows){
    if(!atom(experiment))throw Error('Invalid experiment');
    experiments.set(ref,experiment);
    if(!atom(ref)||!atom(value)||!facts||refs.has(ref))throw Error('Expected independent labelled observations');
    refs.add(ref);
  }
  const fields=Object.keys(rows[0]?.facts??{}).filter(k=>rows.every(t=>present(t.facts,k))).sort();
  const rivals=[];
  let attempts=0,cut=false;
  const varied=distinct(rows.map(t=>t.value)).length>1;
  if(rows.length&&(constant||varied)){
    outer:for(let i=0;i<=Math.min(width,fields.length);i++){
      for(const keys of subsets(fields,i)){
        if(attempts>=limit){cut=true;break outer}
        attempts++;
        const {cells}=table(rows,keys);
        if(cells&&[...cells.values()].every(t=>t.refs.length>=repeats&&
          distinct(t.refs.map(ref=>experiments.get(ref))).length>=repeats))
          rivals.push({keys,cells,contrasts:explain(rows,keys)});
      }
      if(rivals.length)break;
    }
  }
  const rules=rivals.map(({keys,contrasts,cells})=>({keys,contrasts,groups:cells.size}));
  function forecast(facts,trace=true){
    if(cut)return {status:'unfinished'};
    if(!rivals.length)return {status:'insufficient'};
    const answers=rivals.map(({keys,cells})=>{
      if(!keys.every(k=>present(facts,k)))return;
      const cell=cells.get(project(keys,facts));
      if(cell)return {value:cell.value,...trace&&{refs:cell.refs.slice()}};
    });
    if(answers.some(t=>!t))return {status:'unknown'};
    const values=distinct(answers.map(t=>t.value));
    if(values.length>1)return {status:'disputed',answers};
    return {status:'supported',value:values[0],answers};
  }
  return {rules,attempts,cut,forecast};
}

function predictKnown(names,read){
  return facts=>Object.fromEntries(names.flatMap(name=>{
    const result=read(facts,name);
    return result.status==='supported'?[[name,result.value]]:[];
  }));
}

// Re-induce after each addition or withdrawal. Incomplete observations
// constrain only the properties that the observer could actually see.
export function inferConsequences(samples,options){
  const names=distinct(samples.flatMap(t=>Object.keys(t.effects))).sort();
  const models=new Map(names.map(name=>[name,induceResponse(
    samples.filter(t=>present(t.effects,name)).map(({ref,experiment,facts,effects})=>({ref,experiment,facts,value:effects[name]})),options
  )]));
  const read=(facts,name)=>models.get(name)?.forecast(facts)??{status:'insufficient'};
  const forecast=predictKnown(names,read);
  return {models,read,forecast};
}

// Check each transferred property independently. A disagreement invalidates
// its old scope, not other properties of the context. Reusing a prior also
// requires local witnesses for *this* class of input under each rival rule.
// A single conflicting measurement is not itself an alternative law.
export function reviewConsequences(prior,samples,options){
  const local=inferConsequences(samples,options);
  const experiments=new Map(samples.map(t=>[t.ref,t.experiment??t.ref]));
  const reviews=new Map();
  for(const [name,model] of prior.models){
    const seen=samples.filter(t=>present(t.effects,name));
    const tests=model.cut?[]:model.rules.map(({keys})=>{
      const observed=new Map();
      const rows=seen.filter(t=>keys.every(k=>present(t.facts,k)))
        .map(t=>({facts:t.facts,value:t.effects[name],ref:t.ref}));
      return {keys,observed,measured:table(rows,keys)};
    });
    const contradictions=[];
    for(const {ref,facts,effects} of samples){
      if(!present(effects,name))continue;
      const q=model.forecast(facts);
      if(q.status!=='supported')continue;
      if(effects[name]!==q.value){contradictions.push(ref);continue}
      for(const {keys,observed} of tests){
        const hash=project(keys,facts);
        if(!observed.has(hash))observed.set(hash,ref);
      }
    }
    reviews.set(name,{tests,contradictions});
  }
  function read(facts,name){
    const current=local.read(facts,name);
    const r=reviews.get(name);
    if(!r||r.contradictions.length||!r.tests.length||
      current.status==='disputed'||current.status==='unfinished')return {...current,source:'local'};
    const origin=prior.read(facts,name);
    if(origin.status!=='supported')return {...current,source:'local'};
    const witnesses=r.tests.map(t=>t.observed.get(project(t.keys,facts)));
    if(witnesses.some(x=>x==null))return {...current,source:'local'};
    if(current.status==='supported'&&origin.value!==current.value)
      return {status:'disputed',source:'conflict',current,origin};
    return {...origin,witnesses,source:'transfer'};
  }
  const names=distinct([...reviews.keys(),...local.models.keys()]);
  const forecast=predictKnown(names,read);
  // Transfer just the questions (which properties discriminate?) while
  // remeasuring all the answers. A contradiction within any transferred
  // class is evidence the representation itself needs to be rediscovered.
  function calibrate(facts,name){
    const r=reviews.get(name);
    if(!r?.tests.length||r.tests.some(t=>t.measured.conflict))
      return {status:'unidentified',source:'scope'};
    const witnesses=r.tests.map(t=>t.keys.every(k=>present(facts,k))?
      t.measured.cells.get(project(t.keys,facts)):undefined);
    if(witnesses.some(c=>!c||distinct(c.refs.map(ref=>experiments.get(ref))).length<(options?.repeats??2)))
      return {status:'unknown',source:'scope'};
    if(distinct(witnesses.map(c=>c.value)).length!==1)return {status:'disputed',source:'scope'};
    return {status:'supported',value:witnesses[0].value,source:'scope',
      witnesses:witnesses.map(c=>c.refs.slice())};
  }
  const calibrated=predictKnown(names,calibrate);
  return {local,reviews,read,forecast,calibrate,calibrated};
}
