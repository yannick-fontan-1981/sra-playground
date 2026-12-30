import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';

function centered(rows,group){
  const cells=Map.groupBy(rows,group);
  let mean=0,n=0,mixed=0,actual=0;
  for(const cases of cells.values()){
    // Exchange observed signs within the group, preserving their
    // marginal frequency exactly. No simulation or fitted parameter.
    const rate=cases.filter(t=>t.answer).length/cases.length;
    const truth=cases.filter(t=>t.correct===t.challenger).length;
    mean+=rate*truth+(1-rate)*(cases.length-truth);
    if(rate>0&&rate<1&&truth&&truth<cases.length){
      n+=cases.length;mixed++;
      actual+=cases.filter(t=>t.vote===t.correct).length;
    }
  }
  return {groups:cells.size,mixed,varied:n,actual,mean,gap:rows.filter(t=>t.vote===t.correct).length-mean};
}
export function check(events){
  const rows=events.filter(t=>t.answer!=null);
  const prior=rows.filter(t=>t.prior===t.correct).length,right=rows.filter(t=>t.vote===t.correct).length;
  const byProblem=[...Map.groupBy(events,t=>t.key).values()];
  const gain=t=>Number(t.vote===t.correct)-Number(t.prior===t.correct);
  const delta=sum(byProblem,r=>sum(r,gain)/r.length);
  const perType=[...Map.groupBy(events,t=>t.formula).values()].map(r=>sum(r,gain));
  const active=t=>t.prior+'/'+t.testPrior;
  const alternate=rows.filter(t=>t.changed);
  return {size:events.length,n:rows.length,prior,revised:rows.length-prior,right,reverse:rows.length-right,
    gap:right-prior,absent:events.length-rows.length,changed:alternate.length,changedGap:sum(alternate,gain),
    firstGap:sum(rows,t=>Number(t.vote===t.correct)-Number(t.first===t.correct)),
    byKind:centered(rows,t=>t.formula+'/'+active(t)),bySource:centered(rows,t=>t.id+'/'+active(t)),
    problems:byProblem.length,balanced:delta,forms:perType.length,exBest:right-prior-Math.max(0,...perType),
    up:perType.filter(t=>t>0).length,down:perType.filter(t=>t<0).length};
}
export function summarize(records,arm){
  const events=records.map(t=>{
    const {answer,vote,test}=t.trials[arm];
    const changed=JSON.stringify(test?.values)!==JSON.stringify(t.trials.first.test?.values);
    if(answer!=null){
      assert.notEqual(test.prior,test.challenger);
      assert.equal(vote,answer===test.challenger?t.revised:t.prior);
    }else assert.equal(vote,t.prior);
    return {id:t.id,formula:t.formula,key:t.key,correct:t.correct,prior:t.prior,simple:t.symmetric,
      answer,vote,testPrior:test?.prior,challenger:test?.challenger,changed,first:t.trials.first.vote,
      same:test&&!test.different,fresh:test?.fresh,unfamiliar:test?.unfamiliar};
  });
  const groups={all:events,simple:events.filter(t=>t.simple),complex:events.filter(t=>!t.simple),
    same:events.filter(t=>t.same),different:events.filter(t=>t.same===false),
    fresh:events.filter(t=>t.fresh),unfamiliar:events.filter(t=>t.unfamiliar)};
  return Object.fromEntries(Object.entries(groups).map(([k,rows])=>[k,check(rows)]));
}
export function main(){
  const {summary,records}=read(evidence+'U545b-experiments.json.gz');
  assert.equal(summary.proof,digest(records));
  const results={};
  for(const [name,items]of Object.entries({original:records.filter(t=>t.original),all:records})){
    const arms=results[name]={};
    for(const k of Object.keys(records[0].trials)){
      const m=arms[k]=summarize(items,k);
      assert.equal(m.all.gap,summary[name].arms[k].vote.net);
      assert.equal(m.all.n,summary[name].arms[k].answered);
    }
  }
  const output={protocol:digest(read(evidence+'U545c-protocol.json')),source:summary.proof,proof:digest(results),...results};
  if(process.argv.includes('--save'))save(evidence+'U545d-controls.json',output);
  console.log(output.proof);
  for(const [k,{all:v,same,different,complex}]of Object.entries(results.original)){
    console.log(k,v.n,v.prior,v.right,v.gap,v.exBest,v.balanced.toFixed(1),v.byKind.gap.toFixed(1),
      v.bySource.gap.toFixed(1),same.gap,different.gap,complex.gap);
  }
}
if(import.meta.main)main();
