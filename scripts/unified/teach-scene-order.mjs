// Learn statements about the EFFECT, not the chosen input. Isolating
// siblings of each target precedes both fitting and model selection.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {fitChoices} from './fit-choices.mjs';
import {assemble} from './reply-contrasts.mjs';
import {names} from '../../src/gsa/factors/scene-order.mjs';
import {language,compile} from '../../src/gsa/factors/priority-votes.mjs';

const path=evidence+'U223a-replies.json.gz';
const modes=['all','move','point','operate'];
const unit=1/8;
const dictionary=language(names);
export function prediction(questions,votes,terms=dictionary){
  const ballot=compile(votes,terms);
  const values=questions.map(t=>{
    const n=ballot(t.terms[0])-ballot(t.terms[1]);
    const delta=n*unit;
    return {correct:Number(n>0),wrong:Number(n<0),tie:Number(n===0),
      rank:n===0?.5:Number(n>0),advantage:1-Math.log2(1+2**(-delta))};
  });
  return {count:questions.length,...Object.fromEntries(['rank','correct','wrong','tie','advantage'].map(k=>
    [k,sum(values,t=>t[k])/questions.length]))};
}
const questions=(cases,k)=>cases.flatMap(t=>k==='all'?t.choices:
  t.channel===k?t.choices.filter(q=>q.channel===k):[]);
export function study(data){
  matchSet(data,successes);
  const source=read(evidence+'U28-bank.json.gz');
  const donors=data.filter(t=>t.cases.length);
  const rows=[];
  const folds=source.cohorts.map(({test,train})=>{
    const sample=donors.filter(t=>train.includes(t.code));
    assert(sample.every(t=>!test.includes(t.code)));
    const bank={},paths={};
    for(const k of modes){
      const cases=sample.map(t=>questions(t.cases,k));
      const {votes,path}=fitChoices(cases,names,{steps:48,unit});
      bank[k]=votes;paths[k]=path;
    }
    for(const t of donors.filter(r=>test.includes(r.code))){
      const results={};
      for(const k of modes){
        const q=questions(t.cases,k);
        if(!q.length)continue;
        results[k]={global:prediction(q,bank.all),channel:prediction(q,bank[k])};
      }
      for(const [name,keep]of Object.entries({opening:t=>t.opening,late:t=>t.creditNext})){
        const q=questions(t.cases.filter(keep),'all');
        if(q.length)results[name]={global:prediction(q,bank.all)};
      }
      rows.push({code:t.code,results});
    }
    return {test,donors:sample.map(t=>t.code),models:bank,paths,hash:digest(bank)};
  });
  matchSet(rows,donors.map(t=>t.code));
  const summary={};
  for(const key of [...modes,'opening','late']){
    const accounts=rows.flatMap(t=>t.results[key]??[]);
    if(!accounts.length)continue;
    const tab=summary[key]={};
    for(const k of Object.keys(accounts[0])){
      const list=accounts.map(t=>t[k]);
      tab[k]={n:sum(list,t=>t.count),games:list.length,
        better:list.filter(t=>t.rank>.5).length,worse:list.filter(t=>t.rank<.5).length,
        ...Object.fromEntries(['rank','tie','advantage'].map(v=>[v,sum(list,t=>t[v])/list.length]))};
    }
  }
  return {source:digest(data),identity:digest(source.identities),unit,folds,rows,summary};
}
if(import.meta.main){
  const [mode,file]=process.argv.slice(2);
  const record=study(file?read(file):assemble());
  if(mode==='--write')save(path,record);
  else if(mode!=='--preview')assert.deepEqual(record,read(path));
  console.log(record.summary);
}
