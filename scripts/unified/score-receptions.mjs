// Compare only decisions that can distinguish two gestures. Answers to
// alternatives affect the evaluation, never the learner's current history.
// Split by connected components of equivalent openings and source families.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {Receptions,concepts,train,validatePrior,outcome,readouts} from '../../src/gsa/factors/receptions.mjs';
export const options=['chance','site','local','mean','learned','combined'];
export const counts=()=>Object.fromEntries(readouts.map(k=>[k,
  Object.fromEntries(['samples','questions','hits','distinguishes','all','partial','no','positive','negative',
    'revised','joint','parent','child','right','wrong','repairs','errors'].map(k=>[k,0]))]));
const init=()=>Object.fromEntries(options.map(k=>[k,counts()]));
const add=(all,data)=>{for(const k of options)for(const field of readouts)
  for(const [m,n]of Object.entries(data[k][field]))all[k][field][m]+=n};
const sign=t=>Math.sign(t-.5);
export function evaluate(series,prior){
  const out=init(),memory=new Receptions(prior);
  for(const {origins}of series){
    memory.reset();
    for(const {choices}of origins){
      assert(new Set(choices.map(q=>q.d)).size===choices.length);
      assert(choices.length>=1&&choices.length<=4);
      const requests=choices.map(({d,site,local})=>({d,site,local}));
      for(const name of readouts){
        const predictions=requests.map(q=>memory.forecast(q,name));
        const pairs=[];
        for(const [i,q]of choices.entries()){
          const observed=outcome(q,name);
          if(observed==null)continue;
          const r=predictions[i];
          for(const v of options){
            const score=v==='chance'?.5:r[v],stats=out[v][name];
            stats.samples++;stats[observed?'positive':'negative']++;
            const ok=(p)=>sign(p)*(observed?1:-1);
            const a=ok(score),b=ok(r.mean);
            stats.right+=+(a===1);stats.wrong+=+(a===-1);
            if(v==='combined'&&r.answer){
              stats[r.answer.by]++;stats.revised+=+(a!==b);
              stats.repairs+=+(a===1&&b===-1);stats.errors+=+(a===-1&&b===1);
            }
          }
          pairs.push({r,observed});
        }
        if(!pairs.some(t=>t.observed)||!pairs.some(t=>!t.observed))continue;
        for(const v of options){
          const score=({r})=>v==='chance'?.5:r[v];
          const top=Math.max(...pairs.map(score)),selected=pairs.filter(t=>score(t)===top);
          const hits=selected.filter(t=>t.observed).length,stats=out[v][name];
          stats.questions++;
          stats.hits+=12*hits/selected.length;
          stats.distinguishes+=+(selected.length<pairs.length);
          stats[hits===0?'no':hits===selected.length?'all':'partial']++;
        }
      }
      memory.observe(choices[0]);
    }
  }
  return out;
}
export function cross(packet,folds){
  matchSet(packet.rows,successes);
  assert.equal(packet.proof,digest(packet.rows));
  const prepared=packet.rows.map(row=>({...row,models:concepts(row.episodes.flatMap(t=>t.origins))}));
  const total=init(),sources=[],groups=[];
  for(const {train:ids,test}of folds){
    const trainSet=prepared.filter(t=>ids.includes(t.code));
    assert(trainSet.every(t=>!test.includes(t.code)));
    const prior=validatePrior(train(trainSet.map(t=>t.models)));
    const stats=init(),cases=[];
    for(const row of prepared.filter(r=>test.includes(r.code))){
      const results=evaluate(row.episodes,prior);
      add(stats,results);add(total,results);
      cases.push({code:row.code,results});
    }
    sources.push(...cases);
    groups.push({donors:trainSet.length,exclusion:digest(test),prior,stats});
  }
  matchSet(sources,successes);
  const contrast={};
  for(const name of readouts)for(const v of options){
    const diff=sources.map(t=>t.results[v][name].hits-t.results.chance[name].hits);
    (contrast[name]??={})[v]={better:diff.filter(x=>x>0).length,worse:diff.filter(x=>x<0).length};
  }
  return {scope:'Development sources. Models excluded by family. Every candidate scored before reading this transition. Measurements that require visibility abstain on missing roles and terminal screens. Among sets with both true and false, hits are in twelfths of one correct choice, with equal shares on ties. The loss channel tests identification of danger. It is not a recommendation to lose.',
    input:packet.proof,total,contrast,groups,sources};
}
export function lessons(report,folds){
  assert.equal(report.groups.length,folds.length);
  return {inputs:report.input,folds:folds.map(({train,test},i)=>{
    const q=report.groups[i];
    assert.equal(q.exclusion,digest(test));
    const donors=successes.filter(c=>train.includes(c));
    assert.equal(q.donors,donors.length);
    assert(!donors.some(c=>test.includes(c)));
    const models=validatePrior(q.prior);
    return {test,donors,models,hash:digest(models)};
  })};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=cross(read(evidence+'U396a-passages.json.gz'),read(evidence+'U28-bank.json.gz').cohorts);
  save(process.argv[2],r);
  if(process.argv[3])save(process.argv[3],lessons(r,read(evidence+'U28-bank.json.gz').cohorts));
  for(const field of readouts){
    const s=r.total.combined[field];
    console.log(field,s.samples,s.positive,s.questions,options.map(k=>+(r.total[k][field].hits/12).toFixed(2)),
      s.revised,s.repairs,s.errors,s.joint,s.parent,s.child);
  }
}
