// The archive supplies evidence of the effects of alternatives on the
// very same image. Outcome labels are never passed to the ranking step.
// The held-out cohort contains potential equivalents of the test game.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,matchSet,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {assess} from '../../src/gsa/factors/response-learning.mjs';
import {rank,summarize,pool,validated} from '../../src/gsa/factors/paired-preferences.mjs';

const file=evidence+'U392b-rules.json.gz',results=evidence+'U392b-preferences.json';
const measure=()=>({cases:0,terminal:0,highest:0,top:0,resolved:0,strict:0,
  complete:0,finishes:0,decisive:0,correct:0,wrong:0,uncertain:0});
export function compare(row,values,scores){
  const hi=Math.max(...values);
  if(hi===Math.min(...values))return;
  const top=Math.max(...scores);
  const best=scores.flatMap((v,i)=>top-v<1e-10?[i]:[]);
  const right=best.filter(i=>values[i]===hi).length;
  row.cases++;row.highest+=right/best.length;row.top+=Number(right===best.length);
  row.resolved+=+(best.length===1);
  row.strict+=+(right===1&&best.length===1);
  if(hi===2){row.terminal++;row.finishes+=right/best.length;row.complete+=+(right===best.length)}
  for(let i=0;i<scores.length;i++)for(let j=i+1;j<scores.length;j++){
    if(values[i]===values[j])continue;
    row.decisive++;
    if(Math.abs(scores[i]-scores[j])<1e-10)row.uncertain++;
    else if((scores[i]-scores[j])*(values[i]-values[j])>0)row.correct++;
    else row.wrong++;
  }
}
export function predict(input,learned,prior){
  // Discard even a stray evaluation label when called on raw data.
  const choices=input.map(({mask,values})=>({mask,values}));
  const fixed=choices.map(f=>assess(prior,undefined,f).fixed);
  const wide=rank(choices,learned,{depth:0}).rows;
  const kind=rank(choices,learned,{depth:1}).rows;
  const narrow=rank(choices,learned).rows;
  const strong=rank(choices,learned,{strong:true}).rows;
  const score=q=>q.change+q.credit+q.safety;
  return {uniform:choices.map(()=>0),fixed,
    global:wide.map(score),kind:kind.map(score),context:narrow.map(score),strong:strong.map(score),
    effect:narrow.map(t=>t.change),goal:narrow.map(t=>t.credit),
    combined:narrow.map((t,j)=>fixed[j]+score(t)/3)};
}
export function assessCases(episodes,learned,prior){
  const tally={};
  for(const rows of episodes)for(const choices of rows){
    const predictions=predict(choices,learned,prior);
    for(const [k,scores]of Object.entries(predictions))
      compare(tally[k]??=measure(),choices.map(o=>o.value),scores);
  }
  return tally;
}
export function aggregate(sums){
  const totals={},versus={};
  for(const t of sums)for(const [key,record]of Object.entries(t.tally)){
    const s=totals[key]??=measure();
    for(const k of Object.keys(s))s[k]+=record[k];
    const d=versus[key]??={better:0,worse:0,up:0,down:0,mean:0,n:0};
    const a=record.highest-t.tally.fixed.highest,b=record.finishes-t.tally.fixed.finishes;
    d.better+=+(a>1e-9);d.worse+=+(a< -1e-9);d.up+=+(b>1e-9);d.down+=+(b< -1e-9);
    if(record.cases){d.n++;d.mean+=a/record.cases}
  }
  for(const d of Object.values(versus))d.mean/=d.n||1;
  return {totals,versus};
}
export function report(){
  const rows=read(evidence+'U350a-observations.json.gz');
  const baseline=read(evidence+'U350a-learning.json.gz');
  const {cohorts}=read(evidence+'U28-bank.json.gz');
  matchSet(rows,successes);assert.equal(digest(rows),baseline.inputs);
  const maps=new Map(rows.map(r=>[r.code,summarize(r.episodes)]));
  const folds=[],sums=[];
  for(const {test,train}of cohorts){
    assert(test.every(t=>!train.includes(t)));
    const donors=successes.filter(k=>train.includes(k));
    const fixed=baseline.folds.find(f=>digest(f.test)===digest(test));
    assert(fixed);assert.equal(fixed.hash,digest(fixed.models));
    assert.deepEqual(donors.slice().sort(),fixed.donors.slice().sort());
    const models=pool(donors.map(k=>maps.get(k))),learned=validated(models);
    folds.push({test,donors,models,hash:digest(models)});
    for(const {code,episodes}of rows.filter(r=>test.includes(r.code))){
      assert(!donors.includes(code));
      sums.push({code,tally:assessCases(episodes,learned,fixed.models)});
    }
  }
  matchSet(sums,successes);
  const inputs=digest(rows);
  return {lessons:{inputs,folds},measurement:{inputs,scope:'Observed alternative outcomes at the same state of admitted successful trajectories. Scores exclude all of the receiving cohort. Ties split one unit of credit. No independent play or victory inferred.',
    counts:folds.map(f=>f.models.length),...aggregate(sums),sums}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {lessons,measurement}=report();
  if(process.argv.includes('--save')){save(file,lessons);save(results,measurement)}
  else {assert.deepEqual(read(file),lessons);assert.deepEqual(read(results),measurement)}
  for(const [k,r]of Object.entries(measurement.totals)){
    const d=measurement.versus[k];
    console.log(k,r.cases,r.terminal,r.highest.toFixed(2),r.finishes.toFixed(2),r.top,r.complete,
      r.correct,r.wrong,d.better,d.worse,d.up,d.down);
  }
}
