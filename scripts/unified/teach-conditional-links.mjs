import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,matchSet,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {compare} from './teach-paired-preferences.mjs';
import {assess} from '../../src/gsa/factors/response-learning.mjs';
import {validated,rank} from '../../src/gsa/factors/paired-preferences.mjs';
import {teachLinks,mergeLinks,checkLinks,contingency} from '../../src/gsa/factors/conditional-links.mjs';

const file=evidence+'U393a-links.json.gz',results=evidence+'U393a-prospective.json';
function add(t,s){
  for(const [k,x]of Object.entries(s))t[k]=(t[k]??0)+x;
}
const measure=()=>({cases:0,terminal:0,highest:0,top:0,resolved:0,strict:0,complete:0,
  finishes:0,decisive:0,correct:0,wrong:0,uncertain:0});
const best=scores=>scores.flatMap((s,i)=>Math.max(...scores)-s<1e-10?[i]:[]);
const without=(a,j)=>a.filter((_,i)=>i!==j);

function rated(xs,prior,preferences){
  const relative=rank(xs,preferences);
  return xs.map((x,i)=>{
    const {credit,change,safety}=relative.rows[i];
    return assess(prior,undefined,x).fixed+(change+safety+credit)/3;
  });
}
export function opening(group,prior,preferences,links){
  const xs=group.map(({mask,values})=>({mask,values}));
  const scores=rated(xs,prior,preferences);
  const table=xs.map((x,i)=>{
    const rest=without(xs,i),base=rated(rest,prior,preferences);
    const answer=contingency(links,rest,base,x);
    return {base,...answer};
  });
  const active=scores.map((s,i)=>s+table[i].gain);
  return {scores,active,table};
}
// Evaluate the already frozen choice. Even a tied first pick has no
// privileged position: average over all its possible tie-breaks.
export function twoSteps(decision,values,active,revise){
  const {scores,table}=decision;
  const first=best(active?decision.active:scores),hi=Math.max(...values);
  const result={cases:1,terminal:Number(hi===2),initial:0,finish:0,firstCredit:0,
    achieved:0,tests:1,revised:0,requested:0,losing:0};
  const weight=1/first.length;
  for(const j of first){
    const y=values[j],t=table[j];
    result.initial+=weight*Number(y===hi);result.firstCredit+=weight*Number(y===2);
    if(y<0||y===2){
      result.achieved+=weight*Number(y===hi);
      result.finish+=weight*Number(y===2);
      result.losing+=weight*Number(y<0);
      continue;
    }
    const rest=without(values,j),standard=best(t.base);
    const pick=best(!revise?t.base:y===0?t.same:t.changed);
    result.requested+=weight*Number(t.gain>0);
    result.revised+=weight*Number(pick.join(',')!==standard.join(','));
    result.tests+=weight;
    for(const k of pick){
      const z=rest[k];
      result.achieved+=weight*Number(Math.max(y,z)===hi)/pick.length;
      result.finish+=weight*Number(z===2)/pick.length;
      result.losing+=weight*Number(z<0)/pick.length;
    }
  }
  return result;
}
export function review(episodes,prior,preferences,links){
  const wide={},requested={},paired={};
  let scenes=0,reads=0,linked=0,splits=0;
  for(const ep of episodes)for(const group of ep){
    if(group.length<3)continue;
    const policy=opening(group,prior,preferences,links);
    const values=group.map(x=>x.value);
    scenes++;
    for(const [i,t]of policy.table.entries()){
      const y=values[i];
      if(y<0||y===2)continue;
      reads++;linked+=+(t.terms>0);splits+=+(t.gain>0);
      const v=without(values,i);
      for(const [k,x]of Object.entries({before:t.base,correct:y?t.changed:t.same,inverted:y?t.same:t.changed})){
        compare(wide[k]??=measure(),v,x);
        if(t.gain>0)compare(requested[k]??=measure(),v,x);
      }
    }
    if(Math.max(...values)===Math.min(...values))continue;
    for(const [k,[a,b]]of Object.entries({base:[0,0],active:[1,0],update:[0,1],joint:[1,1]}))
      add(paired[k]??={},twoSteps(policy,values,a,b));
  }
  return {wide,requested,paired,coverage:{scenes,reads,linked,splits}};
}
export function aggregate(sums){
  const wide={},requested={},paired={},coverage={};
  for(const r of sums){
    add(coverage,r.coverage);
    for(const [k,x]of Object.entries(r.wide))add(wide[k]??={},x);
    for(const [k,x]of Object.entries(r.requested))add(requested[k]??={},x);
    for(const [k,x]of Object.entries(r.paired))add(paired[k]??={},x);
  }
  const deltas={};
  for(const k of ['active','update','joint']){
    const r=sums.filter(t=>t.paired.base);
    const diff=r.map(t=>t.paired[k].achieved-t.paired.base.achieved);
    const win=r.map(t=>t.paired[k].finish-t.paired.base.finish);
    const count=ds=>({better:ds.filter(v=>v>1e-8).length,worse:ds.filter(v=>v< -1e-8).length});
    deltas[k]={quality:count(diff),credit:count(win)};
  }
  return {wide,requested,paired,coverage,deltas};
}

export function report(){
  const rows=read(evidence+'U350a-observations.json.gz');
  matchSet(rows,successes);
  const inputs=digest(rows);
  const baseline=read(evidence+'U350a-learning.json.gz'),preferences=read(evidence+'U392b-rules.json.gz');
  assert.equal(inputs,baseline.inputs);assert.equal(inputs,preferences.inputs);
  const maps=new Map(rows.map(t=>[t.code,teachLinks(t.episodes)]));
  const sums=[],folds=[];
  for(const {test,donors,...source}of preferences.folds){
    const prior=baseline.folds.find(f=>digest(f.test)===digest(test));
    assert.deepEqual(donors.slice().sort(),prior.donors.slice().sort());
    assert(test.every(k=>!donors.includes(k)));
    assert.equal(digest(prior.models),prior.hash);assert.equal(digest(source.models),source.hash);
    const models=mergeLinks(donors.map(k=>maps.get(k))),links=checkLinks(models);
    folds.push({test,donors,models,hash:digest(models)});
    const rules=validated(source.models);
    for(const {code,episodes}of rows.filter(r=>test.includes(r.code)))
      sums.push({code,...review(episodes,prior.models,rules,links)});
  }
  matchSet(sums,successes);
  return {lessons:{inputs,folds},measurement:{inputs,scope:'At least three real interventions on one state of an admitted development success. Project the value of a second test at the same origin after an observed first effect. Reconstruction cost and the actual ability to return are not inferred. Neither test confers a game victory.',
    counts:folds.map(f=>f.models.length),...aggregate(sums),sums}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {lessons,measurement:r}=report();
  if(process.argv.includes('--save')){save(file,lessons);save(results,r)}
  else {assert.deepEqual(read(file),lessons);assert.deepEqual(read(results),r)}
  console.log('opportunities',JSON.stringify(r.coverage),r.counts);
  for(const [group,items]of Object.entries({wide:r.wide,requested:r.requested}))
    for(const [k,t]of Object.entries(items))console.log(group,k,t.cases,t.terminal,t.highest.toFixed(2),t.finishes.toFixed(2),t.top,t.complete);
  for(const [k,t]of Object.entries(r.paired))
    console.log(k,t.cases,t.terminal,...['initial','achieved','firstCredit','finish','revised','requested','losing'].map(j=>t[j].toFixed(2)));
}
