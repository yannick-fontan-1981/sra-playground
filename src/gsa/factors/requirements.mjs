// Infer a conjunction from interventions or examples. Every accepted row
// must satisfy every requirement. Every rejected row must break at least
// one. A shortest cover of the rejected rows is a compact explanation,
// never a proof about behaviour outside the observed rows.
import {indices,sameSequence} from './collections.mjs';

const known=x=>typeof x==='boolean';

// Keep observational aliases together without treating them as synonyms.
// A fresh case can distinguish even two perfectly correlated predicates.
export function requirements(rows,{width=6,limit=4096}={}){
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(limit)||width<1||limit<1)
    throw Error('Invalid explanation budget');
  const valid=rows.filter(t=>known(t.accepted));
  if(!valid.length)return {status:'insufficient'};
  const n=valid[0].facts.length;
  if(valid.some(t=>t.facts.length!==n))throw Error('Inconsistent vocabulary');
  const yes=valid.filter(t=>t.accepted),no=valid.filter(t=>!t.accepted);
  if(!yes.length||!no.length)return {status:'insufficient'};
  const factors=[];
  for(const j of indices(n)){
    const expected=yes[0].facts[j];
    if(!known(expected)||yes.some(t=>t.facts[j]!==expected))continue;
    // A missing observation cannot eliminate a rejected example.
    const excluded=no.flatMap((t,i)=>known(t.facts[j])&&t.facts[j]!==expected?[i]:[]);
    if(!excluded.length)continue;
    let old=factors.find(t=>sameSequence(t.excluded,excluded));
    if(!old){old={excluded,terms:[]};factors.push(old)}
    old.terms.push({j,expected});
  }
  const groups=no.map((_,i)=>factors.flatMap((t,j)=>t.excluded.includes(i)?[j]:[]));
  const uncovered=groups.flatMap((g,i)=>g.length?[]:[no[i].ref]);
  if(uncovered.length)return {status:'unexplained',uncovered};
  const sorted=groups.slice().sort((a,b)=>a.length-b.length);
  const memo=new Set();
  let best=width,attempts=0,cut=false,answers=[];
  function search(chosen){
    if(chosen.length>best||cut)return;
    const name=chosen.slice().sort((a,b)=>a-b).join(',');
    if(memo.has(name))return;
    if(attempts>=limit){cut=true;return}
    attempts++;memo.add(name);
    const next=sorted.find(g=>!g.some(j=>chosen.includes(j)));
    if(!next){
      if(chosen.length<best){best=chosen.length;answers=[]}
      answers.push(chosen);
      return;
    }
    if(chosen.length===best)return;
    for(const j of next)search([...chosen,j]);
  }
  search([]);
  if(cut||!answers.length)return {status:cut?'unfinished':'beyond-width',attempts};
  const alternatives=answers.map(solution=>solution.map(j=>{
    const {terms,excluded}=factors[j];
    // Demand all other clauses actually read as true. Unknowns elsewhere
    // don't count as a controlled contrast for a particular component.
    const controls=excluded.filter(i=>solution.every(k=>k===j||
      factors[k].terms.every(t=>no[i].facts[t.j]===t.expected)));
    return {terms,exceptions:controls.map(i=>no[i].ref)};
  }));
  return {status:'proposed',attempts,width:best,alternatives,support:yes.map(t=>t.ref)};
}

// Upper and lower truth over the packed alternatives. A negative answer
// requires a false clause whatever the choice of its observational alias.
export function testRequirements(model,facts){
  if(model?.status!=='proposed')return;
  let canPass=false,canFail=false;
  for(const alt of model.alternatives){
    const vals=alt.map(t=>t.terms.map(({j,expected})=>known(facts[j])?facts[j]===expected:null));
    if(vals.every(v=>v.some(x=>x!==false)))canPass=true;
    if(vals.some(v=>v.some(x=>x!==true)))canFail=true;
  }
  return canPass===canFail?undefined:canPass;
}

// Use observed pairs that differ on exactly one nominated predicate.
// The rest of the vocabulary can differ. Return that nuisance distance
// explicitly so callers can distinguish a single measured change.
export function separate(rows,targets){
  const valid=rows.filter(t=>known(t.accepted)&&targets.every(j=>known(t.facts[j])));
  const yes=valid.filter(t=>t.accepted),no=valid.filter(t=>!t.accepted);
  const tests=targets.map(j=>({j}));
  for(const a of yes)for(const b of no){
    const diff=targets.filter(j=>a.facts[j]!==b.facts[j]);
    if(diff.length!==1)continue;
    const t=tests[targets.indexOf(diff[0])];
    const changed=a.facts.reduce((n,v,i)=>n+Number(!known(v)||v!==b.facts[i]),0)-1;
    if(!t.witness||changed<t.witness.changed)
      t.witness={pass:a.ref,fail:b.ref,changed,passValue:a.facts[t.j]};
  }
  return tests;
}
