// Learn which distinction to trust from paired observations. Each
// clause is a short, reversible proposal. A second predicate can
// qualify an earlier preference. Unseen alternatives are not negatives.
import {portable} from './conditional-order.mjs';

const vocabulary=row=>{
  if(!Array.isArray(row.conditions)||!row.conditions.every(portable)||typeof row.win!=='boolean')
    throw Error('Need an observed outcome and transferable properties');
  return new Set(row.conditions);
};
const before=(a,b)=>a.length-b.length||a.localeCompare(b,'en');
export function examples(sources){
  const terms=new Set(),records=[],pairs=[];
  for(const [source,tasks]of sources.entries()){
    const opposed=tasks.filter(v=>v.some(t=>t.win)&&v.some(t=>!t.win));
    for(const menu of opposed){
      const rows=menu.map(t=>{
        const conditions=vocabulary(t);
        for(const f of conditions)terms.add(f);
        records.push({source,conditions});
        return {win:t.win,index:records.length-1};
      });
      const pos=rows.filter(t=>t.win),neg=rows.filter(t=>!t.win);
      for(const x of pos)for(const y of neg)
        pairs.push({source,yes:x.index,no:y.index,weight:1/(opposed.length*pos.length*neg.length)});
    }
  }
  return {records,pairs,terms};
}
function columns({records,terms}){
  const all=[],seen=new Set();
  for(const f of [...terms].sort(before)){
    const values=Uint8Array.from(records,t=>+t.conditions.has(f));
    const fingerprint=values.join('');
    if(seen.has(fingerprint))continue;
    seen.add(fingerprint);
    const yes=new Set(),no=new Set(),different=new Set();
    let population=0;
    for(const [i,t]of records.entries()){
      if(values[i]){yes.add(t.source);population++}
      else no.add(t.source);
    }
    for(const id of yes)if(no.has(id))different.add(id);
    if(!population||population===records.length)continue;
    all.push({f,values,split:different.size,support:Math.min(yes.size,no.size),
      spread:Math.min(population,records.length-population)});
  }
  return all.sort((a,b)=>b.support-a.support||b.split-a.split||b.spread-a.spread||before(a.f,b.f));
}
export function contrasts(data,{maxContext=128,minimum=2,joint=false}={}){
  const atoms=columns(data),pairs=data.pairs;
  const choices=[],duplicates=new Set();
  const consider=(a,b)=>{
    const yes=[],no=[],pos=new Set(),neg=new Set();
    for(let i=0;i<pairs.length;i++){
      const p=pairs[i];
      const left=a.values[p.yes]&&(!b||b.values[p.yes]),right=a.values[p.no]&&(!b||b.values[p.no]);
      if(left&&!right){yes.push(i);pos.add(p.source)}
      if(right&&!left){no.push(i);neg.add(p.source)}
    }
    if(Math.max(pos.size,neg.size)<minimum)return;
    // One orientation of a binary contrast suffices for selection.
    const key=(!no.length||yes.length&&yes[0]<no[0])?
      yes.join(',')+'|'+no.join(','):no.join(',')+'|'+yes.join(',');
    if(duplicates.has(key))return;
    duplicates.add(key);
    choices.push({terms:b?[a.f,b.f]:[a.f],yes,no,positive:pos.size,negative:neg.size});
  };
  for(const a of atoms)consider(a);
  if(joint)for(let i=0;i<Math.min(maxContext,atoms.length);i++)
    for(let j=0;j<i;j++)consider(atoms[j],atoms[i]);
  return {choices,atoms:atoms.length};
}
function sum(indices,weights){
  let s=0;
  for(const i of indices)s+=weights[i];
  return s;
}
export function learnClauses(sources,options={}){
  const {roundCost=.04,maxTerms=24,minimum=2,tolerance=1e-9}=options;
  if(!Number.isInteger(minimum)||minimum<1||!(roundCost>0)||!Number.isInteger(maxTerms)||maxTerms<1)
    throw Error('Require bounded positive costs');
  const data=examples(sources);
  const {choices,atoms}=contrasts(data,options);
  const used=new Set(),clauses=[],n=data.pairs.length;
  const weights=Float64Array.from(data.pairs,t=>t.weight);
  for(let k=0;k<maxTerms;k++){
    let best,value=tolerance;
    for(const c of choices){
      if(used.has(c))continue;
      const plus=sum(c.yes,weights),minus=sum(c.no,weights);
      if((plus>minus?c.positive:c.negative)<minimum)continue;
      const improvement=(Math.sqrt(plus+roundCost)-Math.sqrt(minus+roundCost))**2;
      if(improvement<=value)continue;
      best={c,plus,minus};value=improvement;
    }
    if(!best)break;
    const {c,plus,minus}=best,weight=.5*Math.log((plus+roundCost)/(minus+roundCost));
    used.add(c);
    clauses.push({terms:c.terms,weight,positive:c.positive,negative:c.negative,
      for:c.yes.length,against:c.no.length,improvement:value});
    // Pay more attention to still unresolved comparisons. The total
    // source mass is bounded and initialized anew for each study.
    for(const i of c.yes)weights[i]*=Math.exp(-weight);
    for(const i of c.no)weights[i]*=Math.exp(weight);
  }
  return {clauses,considered:choices.length,atoms,pairs:n,sources:sources.length};
}
export function clauseScore({clauses}){
  if(!Array.isArray(clauses)||clauses.some(t=>!Array.isArray(t.terms)||t.terms.length<1||
    t.terms.length>2||!t.terms.every(portable)||!Number.isFinite(t.weight)))
    throw Error('Invalid learned condition');
  return (terms,explain)=>{
    const facts=new Set(terms);
    let answer=0;
    for(const c of clauses)if(c.terms.every(k=>facts.has(k))){
      answer+=c.weight;
      if(explain)explain(c);
    }
    return answer;
  };
}
