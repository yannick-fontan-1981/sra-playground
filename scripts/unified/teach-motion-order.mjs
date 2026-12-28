import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {fitChoices} from './fit-choices.mjs';
import {language,compile} from '../../src/gsa/factors/priority-votes.mjs';
import {progressFields,evenVotes} from '../../src/gsa/factors/progress-signs.mjs';
import {motionFields,tournament} from '../../src/gsa/factors/motion-order.mjs';

const input=evidence+'U223e-menus.json.gz',dest=evidence+'U223f-movement.json.gz';
const dictionary=language(motionFields);
const unit=.125;

export function pairs(q){
  const cases=[];
  for(let j=0;j<q.n;j++)if(j!==q.target&&q.target>=0){
    const a=Math.min(j,q.target),b=Math.max(j,q.target);
    cases.push({terms:q.terms[a][b],target:Number(j===a)});
  }
  return cases;
}
function assess(questions,model){
  const vote=compile(model,dictionary);
  const results=questions.map(q=>{
    const scores=tournament(q.terms,vote),max=Math.max(...scores);
    const score=scores[q.target],tie=scores.filter(x=>x===max).length;
    const rank=q.target>=0&&score===max?1/tie:0;
    if(q.target<0)return {rank,advantage:0,unique:false};
    const value=x=>2**(unit*(x-max)/q.n);
    const advantage=Math.log2(value(score)*q.n/sum(scores,value));
    return {rank,advantage,unique:tie===1};
  });
  return {n:questions.length,found:questions.filter(t=>t.target>=0).length,
    ...Object.fromEntries(['rank','advantage','unique'].map(k=>[k,sum(results,t=>Number(t[k]))/questions.length]))};
}
export function learn(data=read(input)){
  matchSet(data,successes);
  const bank=read(evidence+'U28-bank.json.gz'),prior=read(evidence+'U223b-directions.json.gz');
  const material=data.filter(t=>t.questions.length),rows=[];
  const folds=bank.cohorts.map(({train,test})=>{
    const study=material.filter(t=>train.includes(t.code)&&t.questions.some(q=>q.target>=0));
    const donors=study.map(t=>t.code);
    assert(donors.every(t=>!test.includes(t)));
    const existing=prior.folds.find(f=>digest(f.test)===digest(test));
    assert(existing&&existing.donors.every(c=>!test.includes(c)));
    const examples=study.map(t=>t.questions.flatMap(pairs));
    const library=fitChoices(examples,motionFields,{unit,steps:48});
    const justProgress=fitChoices(examples,progressFields,{unit,steps:48});
    const models={motion:library.votes,appearance:justProgress.votes};
    const hypotheses={uniform:[],momentum:[['movement.direct',1]],local:evenVotes('usual'),
      transferred:existing.models.combined,...models};
    for(const {code,questions}of material.filter(t=>test.includes(t.code))){
      const results={};
      for(const [name,filter]of Object.entries({
        all:()=>true,forecast:t=>t.target>=0,first:t=>t.level===1&&t.target>=0,
        ends:t=>t.terminal&&t.target>=0,turns:t=>t.previous>=0&&t.previous!==t.target&&t.target>=0
      })){
        const menu=questions.filter(filter);
        if(!menu.length)continue;
        results[name]=Object.fromEntries(Object.entries(hypotheses).map(([k,m])=>[k,assess(menu,m)]));
      }
      rows.push({code,results});
    }
    return {test,donors,models,paths:{motion:library.path,appearance:justProgress.path},hash:digest(models)};
  });
  matchSet(rows,material.map(t=>t.code));
  const summary={};
  for(const key of ['all','forecast','first','ends','turns']){
    const eligible=rows.flatMap(r=>r.results[key]??[]);
    if(!eligible.length)continue;
    const table=summary[key]={};
    for(const name of Object.keys(eligible[0])){
      const list=eligible.map(t=>t[name]);
      table[name]={n:sum(list,t=>t.n),games:list.length,better:eligible.filter(t=>t[name].rank>t.uniform.rank).length,
        worse:eligible.filter(t=>t[name].rank<t.uniform.rank).length,
        ...Object.fromEntries(['rank','advantage','unique'].map(k=>[k,sum(list,t=>t[k])/list.length]))};
    }
  }
  return {source:digest(data),identity:digest(bank.identities),folds,rows,unit,summary};
}
if(import.meta.main){
  const r=learn();
  if(process.argv[2]==='--write')save(dest,r);
  else assert.deepEqual(r,read(dest));
  console.log(r.summary.forecast);
}
