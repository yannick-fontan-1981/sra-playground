import assert from 'node:assert/strict';
import {read,save,digest,evidence,sum,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {assemble} from './choice-scenes.mjs';
import {fitChoices} from './fit-choices.mjs';
import {names} from '../../src/gsa/factors/choice-history.mjs';
import {compile,language} from '../../src/gsa/factors/priority-votes.mjs';

const path=evidence+'U221b-priorities.json.gz';
const form=language(names);
const stages={image:3,previous:4,experience:5};
export function assess(cases,votes){
  const vote=compile(votes,form);
  const rows=cases.map(({terms,target,terminal,continued})=>{
    const values=terms.map(t=>vote(t));
    const top=Math.max(...values),value=values[target];
    const ties=values.filter(t=>t===top).length;
    const higher=values.filter(t=>t>value).length;
    const count=values.filter(t=>t===value).length;
    const same=terms.filter(t=>t.every((v,i)=>terms[target]?.[i]===v)).length;
    return {top:target>=0&&value===top?1/ties:0,
      near:target>=0&&higher<5?Math.min(1,(5-higher)/count):0,terminal,continued,
      exact:target>=0?1/same:0,
      bits:target<0?0:value-top-Math.log2(sum(values,t=>2**(t-top)))+Math.log2(terms.length)};
  });
  const report=q=>({n:q.length,...Object.fromEntries(['top','near','bits','exact'].map(k=>[k,sum(q,t=>t[k])]))});
  return {all:report(rows),opening:report(rows.filter(t=>!t.continued)),terminal:report(rows.filter(t=>t.terminal))};
}
export function fit(material,steps=32){
  matchSet(material,successes);
  const bank=read(evidence+'U28-bank.json.gz'),rows=[];
  const examples=material.filter(t=>t.cases.length);
  const folds=bank.cohorts.map(({train,test})=>{
    const group=examples.filter(t=>train.includes(t.code));
    const donors=group.map(t=>t.code);
    assert(donors.every(t=>!test.includes(t)));
    const study=Object.fromEntries(Object.entries(stages).map(([k,n])=>
      [k,fitChoices(group.map(t=>t.cases),names.slice(0,n),{steps})]));
    const models=Object.fromEntries(Object.entries(study).map(([k,v])=>[k,v.votes]));
    for(const {code,cases}of examples.filter(t=>test.includes(t.code))){
      const results=Object.fromEntries(Object.entries({uniform:[],...models}).map(([k,v])=>[k,assess(cases,v)]));
      rows.push({code,results});
    }
    return {test,donors,models,hash:digest(models),paths:Object.fromEntries(Object.entries(study).map(([k,v])=>[k,v.path]))};
  });
  matchSet(rows,examples.map(t=>t.code));
  const summary={};
  for(const key of ['all','opening','terminal']){
    const eligible=rows.filter(t=>t.results.uniform[key].n>0);
    const means=summary[key]={};
    for(const name of ['uniform',...Object.keys(stages)]){
      const profiles=eligible.map(r=>r.results[name][key]);
      means[name]={n:sum(profiles,t=>t.n),games:profiles.length,...Object.fromEntries(['top','near','bits','exact'].map(k=>
        [k,sum(profiles,t=>t[k]/t.n)/profiles.length]))};
    }
  }
  return {source:digest(material),identity:digest(bank.identities),folds,rows,summary};
}
if(import.meta.main){
  const [mode,cache,steps]=process.argv.slice(2);
  const result=fit(cache?read(cache):assemble(),steps?Number(steps):32);
  if(mode==='--write')save(path,result);
  else if(mode!=='--preview')assert.deepEqual(result,read(path));
  console.log(result.summary.all);
}
