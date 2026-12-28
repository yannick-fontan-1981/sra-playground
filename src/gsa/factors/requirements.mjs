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

// Try disjunctive alternatives only after a single conjunction has failed.
// A separating observation partitions the successes. Each resulting
// explanation must independently exclude *all* known failures. The split
// itself does not become a new mandatory condition.
export function alternativesFor(rows,{minSupport=2,...options}={}){
  const single=requirements(rows,options);
  if(single.status==='proposed')return {status:'proposed',variants:[[single]],cost:single.width};
  if(single.status==='unfinished'||single.status==='insufficient')return single;
  const yes=rows.filter(t=>t.accepted===true),no=rows.filter(t=>t.accepted===false);
  if(yes.length<2*minSupport)return single;
  let cost=Infinity,variants=[];
  const seen=new Set(),n=indices(yes[0].facts.length);
  // Collapse tests only for allocating the examples. Keep the original
  // columns when explaining a bin so aliases and rivals remain visible.
  let cut=false;
  function split(side){
    if(cut)return;
    const first=side(yes[0]);
    const signature=yes.map(t=>+(side(t)===first)).join('');
    if(seen.has(signature))return;
    const bins=[yes.filter(side),yes.filter(t=>!side(t))];
    if(bins.some(t=>t.length<minSupport))return;
    if(seen.size>=(options.limit??4096)){cut=true;return}
    seen.add(signature);
    const pair=bins.map(t=>requirements([...t,...no],options));
    if(pair.some(v=>v.status==='unfinished')){cut=true;return}
    if(!pair.every(t=>t.status==='proposed'))return;
    const price=pair[0].width+pair[1].width;
    if(price>cost)return;
    if(price<cost){cost=price;variants=[]}
    variants.push(pair);
  }
  const vary=new Map();
  for(const j of n){
    if(!yes.every(t=>known(t.facts[j])))continue;
    const pivot=yes[0].facts[j];
    const code=yes.map(t=>+(t.facts[j]===pivot)).join('');
    if(code.includes('0'))vary.set(code,j);
  }
  for(const j of vary.values())split(t=>t.facts[j]);
  // Two valid pathways may overlap and lack a separating literal.
  // Try a two-measurement boundary if no single split suffices.
  if(!variants.length&&!cut){
    const columns=[...vary.values()];
    for(const [index,j]of columns.entries())for(const k of columns.slice(0,index)){
      for(const x of [false,true])for(const y of [false,true])
        split(t=>t.facts[j]===x&&t.facts[k]===y);
    }
  }
  if(cut)return {status:'unfinished'};
  return variants.length?{status:'proposed',cost,variants}:single;
}
export function testAlternatives(model,facts){
  if(!model.variants?.length)return;
  const values=model.variants.map(path=>{
    const readings=path.map(t=>testRequirements(t,facts));
    if(readings.includes(true))return true;
    if(readings.every(x=>x===false))return false;
  });
  if(values.every(x=>x===values[0]))return values[0];
}
