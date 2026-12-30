import assert from 'node:assert/strict';
import {digest,evidence,save,read,sum} from './harness.mjs';
import {alternatives,permissions,imagine,allowed} from '../../src/gsa/factors/imagined-permissions.mjs';
import {reconsider,signature} from '../../src/gsa/factors/conditional-forecasts.mjs';
import {inventTest,extraOffers,representatives,answerTest} from '../../src/gsa/factors/experimental-revision.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';

function examine(t,a,cache){
  const anchor=t.anchors[a],{formula}=t;
  const {rows,inputs}=alternatives(formula,anchor,{complete:true});
  if(inputs.length<3||rows.length<3)return [];
  const selected=representatives(formula,anchor);
  assert.deepEqual(rows,selected.map(r=>r.answers));
  assert.equal(inputs.length,anchor.values.length-1);
  const byLaw=rows.map(row=>permissions(formula,anchor.initial,row));
  const results=[];
  for(const [held,actual]of byLaw.entries()){
    const others=byLaw.filter((_,i)=>i!==held);
    let offers;
    for(const {intent,masks}of imagine(others)){
      const matrix=inputs.map((_,j)=>masks.map(m=>!!(m&(1<<(j+1)))));
      const mask=allowed(actual,intent);
      for(let j=0;j<inputs.length;j++){
        const known=inputs.flatMap((_,i)=>i===j?[]:[!!(mask&(1<<(i+1)))]);
        const key=signature(matrix,j,known);
        if(!cache.has(key)){
          const x=reconsider(matrix,j,known);
          cache.set(key,x.independent&&x.conflict&&x.resolved&&x.choices.revise!==x.choices.prior);
        }
        if(!cache.get(key))continue;
        const models=selected.flatMap(({law},i)=>i===held?[]:[law]);
        offers??=extraOffers(formula,anchor.values,anchor.initial,models);
        const {select,...plan}=inventTest(matrix,j,known,intent,offers);
        // Freeze the whole selection before an examiner answers the probes.
        const trials={},answers=new Map();
        for(const [name,test]of Object.entries(select)){
          if(test&&!answers.has(test.values)){
            const response=derive(formula,test.values,selected[held].law);
            const status=response==null?null:allowed(permissions(formula,anchor.initial,[response]),intent)!==1;
            answers.set(test.values,status);
          }
          const answer=answers.get(test?.values);
          trials[name]={test,answer,...answerTest(plan,test,answer)};
        }
        results.push({id:t.id,formula,a,held,intent,j,key,...plan,trials,correct:!!(mask&(1<<(j+1)))});
      }
    }
  }
  return results;
}
const methods=['prior','revised'];
function compare(rows,choose,baseline=t=>t.prior){
  const plus=t=>Number(choose(t)===t.correct)-Number(baseline(t)===t.correct);
  const per=[...Map.groupBy(rows,t=>t.id).values()].map(xs=>sum(xs,plus));
  const changes=rows.filter(t=>plus(t));
  return {n:rows.length,right:sum(rows,t=>Number(choose(t)===t.correct)),repairs:changes.filter(t=>plus(t)>0).length,
    losses:changes.filter(t=>plus(t)<0).length,net:sum(per),entries:per.length,up:per.filter(t=>t>0).length,
    down:per.filter(t=>t<0).length,withoutBest:sum(per)-Math.max(0,...per)};
}
function reduce(rows){
  const arms={},summary={n:rows.length,signatures:new Set(rows.map(t=>t.key)).size,checks:sum(rows,t=>t.checks),
    distinct:sum(rows,t=>t.forecasts),disputes:sum(rows,t=>t.disputes),arms};
  for(const k of methods)arms[k]=compare(rows,t=>t[k]);
  for(const k of Object.keys(rows[0]?.trials??{})){
    const take=t=>t.trials[k],vote=t=>take(t).vote;
    const matched=rows.filter(t=>take(t).answer!=null);
    const equivalent=matched.filter(t=>!take(t).test.different);
    const altered=matched.filter(t=>take(t).test.values!==t.trials.first.test?.values);
    arms[k]={offered:rows.filter(t=>take(t).test).length,answered:matched.length,
      same:equivalent.length,unseen:matched.filter(t=>take(t).test.unseen).length,
      inverts:matched.filter(t=>take(t).test.opposite).length,informative:matched.filter(t=>take(t).test.changes).length,
      vote:compare(rows,vote),refit:compare(rows,t=>take(t).refit),matched:compare(matched,vote),
      sameVote:compare(equivalent,vote),changed:compare(altered,vote,t=>t.trials.first.vote)};
  }
  return summary;
}
export function main(){
  const d=read(evidence+'U456b-interactions.json.gz'),base=read(evidence+'U544b-signatures.json');
  assert.equal(digest(d.records),d.summary.proof);
  const records=[],cache=new Map();
  for(const t of d.records)for(let a=0;a<t.anchors.length;a++)records.push(...examine(t,a,cache).map(v=>({...v,original:d.records.indexOf(t)<207})));
  const items=records.filter(t=>t.original),original=reduce(items),all=reduce(records);
  for(const [k,g]of Object.entries({original,all})){
    const f=base[k].new.methods.revise;
    assert.equal(g.n,f.data[4]+f.data[5]);
    assert.equal(g.arms.revised.net,f.net);
  }
  const summary={protocol:digest(read(evidence+'U545a-protocol.json')),parent:d.summary.proof,
    comparison:base.proof,proof:digest(records),original,all,novelRule:reduce(items.filter(t=>!t.symmetric))};
  if(process.argv.includes('--save')){
    save(evidence+'U545b-experiments.json',summary);
    save(evidence+'U545b-experiments.json.gz',{summary,records});
  }
  console.log(summary.proof);
  console.log('eligible',original.n,original.signatures,original.disputes);
  for(const [k,a]of Object.entries(original.arms))console.log(k,...(a.vote?
    [a.answered,a.same,a.vote.right,a.vote.repairs,a.vote.losses,a.vote.net,a.vote.withoutBest,a.refit.net,a.changed.net]:[a.right,a.net]));
}
if(import.meta.main)main();
