// Only outcome-independent samplers are admitted to training. The
// comparator models may themselves have been fitted on the future test
// fold. Their proposals cannot be used as additional training examples.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,matchSet,sum} from './harness.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {cohort} from './test-natural-actions.mjs';
import {learnComparisons,overview} from './teach-action-evidence.mjs';
import {orderScores} from './teach-relations.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {predict} from '../../src/gsa/factors/induction.mjs';
import {vocabularies,targetClasses,validateClasses,scoreClasses} from '../../src/gsa/factors/target-classes.mjs';

const path=evidence+'U216e-classes.json.gz';
const cache=(dir,c)=>dir+'/'+c+'.json.gz';
export function project({trace,source}){
  const items=[];
  let last;
  for(const [i,event]of trace.events.entries()){
    if(event.d!==6||!event.xy){last=undefined;continue}
    const scene=scan(decode(event.frame,event.w)),level=source.steps[i].level;
    const prior=last?.level===level?last:undefined;
    const candidates=targetClasses(scene,prior);
    items.push({i,visible:[...candidates],afterTap:!!prior});
    last={scene,p:event.xy,level};
  }
  return {source:source.hash,items};
}
export const eligible=t=>t.names.some(k=>['sample','return','representative','centroid'].includes(k));
export function labelCandidates(row,projections,article){
  assert.equal(row.source,projections.source);
  assert.equal(row.source,article.source.hash);
  assert.equal(row.proof,digest(row.events));
  const questions=[];
  for(const [j,t]of row.events.entries()){
    const {visible,i,afterTap}=projections.items[j];
    assert.equal(t.i,i);assert.equal(afterTap,t.prior);
    const before=article.audit.rows[i];
    assert.equal(t.original,before.after.hash);assert.equal(t.base,before.before.hash);
    if(t.original===t.base||!visible.length)continue;
    const labeled=new Map();
    const record=(p,result)=>{
      const id=key(p),changed=result.hash!==t.base,match=result.hash===t.original||result.won>t.won;
      if(labeled.has(id))assert.deepEqual(labeled.get(id),{changed,match});
      labeled.set(id,{changed,match});
    };
    record(article.trace.events[i].xy,before.after);
    for(const {command:c,result}of before.forks)if(c.action===6)record([c.point.x,c.point.y],result);
    for(const a of t.controls)if(eligible(a))record(a.p,a.result);
    const candidates=visible.map(([p,facts])=>({facts,...labeled.get(p)}));
    questions.push({afterTap,candidates});
  }
  return {code:row.code,questions};
}
export function teaching(sample,topic){
  const result={};
  for(const name in vocabularies)result[name]=sample.questions.flatMap(({candidates})=>{
    const yes=[],no=[];
    for(const t of candidates){
      const mask=t.facts[name];
      if(mask==null)continue;
      const condition=topic==='preference'?!!t.match:t[topic];
      if(condition!=null)(condition?yes:no).push(mask);
    }
    return yes.length&&no.length?[{yes,no}]:[];
  });
  return result;
}

const tasks=['preference','match','changed'];
export function fit(samples){
  matchSet(samples,cohort);
  const bank=read(evidence+'U28-bank.json.gz'),answers=[];
  const material=samples.map(t=>({code:t.code,parts:Object.fromEntries(tasks.map(k=>[k,teaching(t,k)]))}));
  const folds=bank.cohorts.map(({train,test})=>{
    const outside=material.filter(t=>train.includes(t.code));
    const donors=outside.map(t=>t.code);
    assert(donors.every(c=>!test.includes(c)));
    const models=Object.fromEntries(tasks.map(k=>{
      const examples=outside.map(t=>t.parts[k]);
      const trees=Object.fromEntries(Object.entries(vocabularies).map(([name,vocabulary])=>
        [name,learnComparisons(examples,name,vocabulary)]));
      return [k,validateClasses(trees)];
    }));
    for(const {code,questions}of samples.filter(t=>test.includes(t.code))){
      const rated={code};
      const track=(name,good,rest)=>{
        // Absent or unlabelled positive addresses receive no credit,
        // preserving the denominator of the end-to-end evaluation.
        const row=!good.length?[0,0,0]:!rest.length?[1,1,1]:orderScores(good,rest);
        (rated[name]??=[]).push(row);
      };
      for(const q of questions){
        const predictions=q.candidates.map(t=>({...t,rating:tasks.map(k=>scoreClasses(t.facts,models[k]))}));
        const feasible=predictions.some(t=>t.match);
        const paired=feasible&&predictions.some(t=>t.match===false);
        const activity=predictions.some(t=>t.changed===true)&&predictions.some(t=>t.changed===false);
        for(const [j,k]of [...tasks,'combined'].entries()){
          const score=t=>k==='combined'?sum(t.rating)/t.rating.length:t.rating[j];
          const yes=predictions.filter(t=>t.match),others=predictions.filter(t=>!t.match);
          track(k,yes.map(score),others.map(score));
          if(paired)track(k+'Verified',yes.map(score),others.filter(t=>t.match===false).map(score));
          if(activity)track(k+'Effects',predictions.filter(t=>t.changed).map(score),
            predictions.filter(t=>t.changed===false).map(score));
        }
        for(const [key,vocabulary]of Object.entries(vocabularies)){
          if(key==='chain'&&!q.afterTap)continue;
          const score=t=>predict(models.preference[key],t.facts[key],undefined,vocabulary);
          track(key,predictions.filter(t=>t.match).map(score),predictions.filter(t=>!t.match).map(score));
        }
        (rated.coverage??=[]).push([+feasible,0,0]);
      }
      answers.push(rated);
    }
    return {test,donors,models,hash:digest(models)};
  });
  matchSet(answers,cohort);
  const keys=[...new Set(answers.flatMap(t=>Object.keys(t)))].filter(k=>k!=='code');
  const byGame=answers.map(t=>Object.fromEntries(keys.map(k=>[k,t[k]??[]])));
  const metrics=overview(byGame,keys);
  for(const [name,result]of Object.entries(metrics)){
    if(!/Verified$|Effects$/.test(name))delete result.pair;
  }
  return {source:digest(samples),boundary:digest(bank.identities),folds,metrics};
}
export function gather(dir,source=reference,physical=read(evidence+'U216d-physical.json.gz')){
  return physical.map(t=>{
    const r=source(t.code);
    return labelCandidates(t,dir?read(cache(dir,t.code)):project(r),r);
  });
}
if(import.meta.main){
  const [mode,dir]=process.argv.slice(2);
  const result=fit(gather(dir));
  if(mode==='--write')save(path,result);
  else assert.deepEqual(result,read(path));
  console.log(result.metrics);
}
