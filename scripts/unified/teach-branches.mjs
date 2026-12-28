import assert from 'node:assert/strict';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {connect} from './forecast-branches.mjs';
import {fitChoices} from './fit-choices.mjs';
import {pairs} from './teach-motion-order.mjs';
import {language,compile} from '../../src/gsa/factors/priority-votes.mjs';
import {tournament} from '../../src/gsa/factors/motion-order.mjs';
import {estimates,fields,weight} from '../../src/gsa/factors/branch-ranking.mjs';
import {balanced,induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {predicates,menuTerms} from '../../src/gsa/factors/branch-opportunities.mjs';

const path=evidence+'U224b-choices.json.gz';
const prev=read(evidence+'U223f-movement.json.gz');
const bank=read(evidence+'U28-bank.json.gz');
assert.equal(prev.unit,weight);
const vocabulary=language(fields);
const contrast=q=>({yes:[q.options[q.target].mask],no:q.options.filter((_,j)=>j!==q.target).map(t=>t.mask)});
function assess(list,arms){
  const results={};
  for(const [k,fn]of Object.entries(arms)){
    let rank=0,advantage=0,unique=0;
    for(const q of list){
      const scores=fn(q),high=Math.max(...scores),ties=scores.filter(t=>t===high).length;
      const probability=scores.map(t=>2**(t-high));
      if(q.target<0)continue;
      rank+=scores[q.target]===high?1/ties:0;
      advantage+=Math.log2(q.n*probability[q.target]/sum(probability));
      unique+=Number(ties===1);
    }
    results[k]={n:list.length,rank:rank/list.length,advantage:advantage/list.length,unique:unique/list.length};
  }
  return results;
}
export function train(data=connect()){
  const rows=[];
  const folds=bank.cohorts.map(({train,test})=>{
    const groups=data.filter(t=>train.includes(t.code)).map(t=>({code:t.code,cases:t.questions.filter(q=>q.target>=0)}))
      .filter(t=>t.cases.length);
    const donors=groups.map(t=>t.code);
    assert(!donors.some(c=>test.includes(c)));
    const progs=fitChoices(groups.map(g=>g.cases.flatMap(q=>pairs({...q,terms:menuTerms(q.terms,q.options)}))),
      fields,{steps:48,unit:prev.unit});
    const observations=groups.map(g=>balanced(g.cases.map(contrast)));
    const tree=induce(observations,{vocabulary:predicates,depth:6});
    checkTree(tree,predicates);
    const models={tree,votes:progs.votes};
    const old=prev.folds.find(f=>digest(f.test)===digest(test));
    assert(digest(old.models)===old.hash);
    const past=compile(old.models.motion,vocabulary);
    const rank=estimates(models);
    const signed=(terms,compute)=>tournament(terms,compute).map(w=>w*prev.unit/terms.length);
    const arms={
      uniform:q=>q.options.map(()=>0),inertia:q=>q.options.map((_,i)=>+(q.previous===i)),
      previous:q=>signed(q.terms,past),
      votes:q=>rank(q).votes,tree:q=>rank(q).tree,common:q=>rank(q).common
    };
    for(const {code,questions:q}of data.filter(t=>t.questions.length&&test.includes(t.code))){
      const results={};
      for(const [k,take]of Object.entries({
        all:()=>true,forecast:t=>t.target>=0,first:t=>t.target>=0&&t.level===1,
        terminal:t=>t.target>=0&&t.terminal,
        turn:t=>t.target>=0&&t.previous>=0&&t.previous!==t.target,
        start:t=>t.target>=0&&t.previous<0,
        repeat:t=>t.target>=0&&t.previous===t.target})){
        const list=q.filter(take);
        if(list.length)results[k]=assess(list,arms);
      }
      rows.push({code,results});
    }
    return {test,donors,models,hash:digest(models),path:progs.path};
  });
  const summary={};
  for(const k of Object.keys(Object.assign({},...rows.map(r=>r.results)))){
    const list=rows.flatMap(t=>t.results[k]??[]);
    const record=summary[k]={};
    for(const name of Object.keys(list[0])){
      const arm=list.map(t=>t[name]);
      record[name]={games:list.length,n:sum(arm,t=>t.n),rank:sum(arm,t=>t.rank)/list.length,
        advantage:sum(arm,t=>t.advantage)/list.length,better:list.filter(t=>t[name].rank>t.inertia.rank).length,
        worse:list.filter(t=>t[name].rank<t.inertia.rank).length};
    }
  }
  return {source:digest(data),identity:digest(bank.identities),folds,rows,unit:prev.unit,summary};
}
if(import.meta.main){
  const result=train();
  if(process.argv[2]==='--write')save(path,result);
  else assert.deepEqual(result,read(path));
  console.log(result.summary.forecast);
}
