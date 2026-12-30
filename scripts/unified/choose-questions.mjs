// Test the choice of a question separately from its orientation.
// The order labels and branch outcomes are joined after the forecast.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {merge,assess,contrast} from './mixed-transfer.mjs';
import {priorQuestions,acquire,applyQuestions} from '../../src/gsa/factors/condition-polarity.mjs';

const examples=items=>items.map(({experience,moveFirst})=>({experience,moveFirst}));
const series=items=>[...Map.groupBy(items,t=>t.episode).values()].map(examples);
export function apply(priors,items){
  const previous=[],answers=[],steps=[];
  let last=-1;
  for(const [episode,group]of Map.groupBy(items,t=>t.episode)){
    assert(last<episode);last=episode;
    const plan={};
    for(const [name,prior]of Object.entries(priors))
      plan[name]=acquire(prior,previous,{compose:name!=='atomic'});
    steps.push({episode,plan});
    for(const {experience,i}of group){
      const predictions=Object.fromEntries(Object.entries(plan).map(([name,t])=>[name,applyQuestions(t,experience)]));
      answers.push({i,episode,predictions});
    }
    previous.push(examples(group));
  }
  return {answers,steps};
}
export function exercise(sources,identities){
  const {sets}=exclusions(identities);
  const groups=[],worlds=[];
  for(const set of new Set(sets.values())){
    const train=sources.filter(w=>!set.has(w.code)),test=sources.filter(w=>set.has(w.code));
    if(!test.length)continue;
    assert(test.every(w=>train.every(t=>!sets.get(w.code).has(t.code))));
    const archive=train.map(t=>series(t.items)),full=priorQuestions(archive);
    const priors={atomic:full,expanded:full,simple:priorQuestions(archive,{projections:false})};
    groups.push({train:train.map(w=>w.code),test:test.map(w=>w.code),full,simple:priors.simple});
    for(const w of test)worlds.push({code:w.code,...apply(priors,w.items)});
  }
  assert.equal(sources.length,worlds.length);
  return {groups,worlds};
}
export function trials(data,original){
  return data.worlds.flatMap(w=>{
    const gold=original.scored.find(t=>t.code===w.code).items;
    assert.equal(gold.length,w.answers.length);
    return w.answers.flatMap((t,k)=>{
      const r=gold[k];
      assert.equal(r.i,t.i);assert.equal(r.episode,t.episode);
      return r.reason==='recovery'?[]:[{...t,code:w.code,moveFirst:r.moveFirst,both:r.both,
        context:r.predictions.context.joint,full:r.predictions.full.joint,seen:r.seen}];
    });
  });
}
const score=(t,p)=>t.both?1:Math.abs(p-.5)<=1e-10?.5:Number((p>.5)===t.moveFirst);
export function summarize(a){
  const methods={};
  for(const [basis,conditions]of Object.entries(a[0].predictions)){
    const r=methods[basis]={};
    for(const option of Object.keys(conditions))r[option]=assess(a,t=>t.predictions[basis][option]);
  }
  const get=(k,b='expanded')=>t=>score(t,t.predictions[b][k]);
  const joint=get('joint');
  return {n:a.length,tied:a.filter(t=>t.both).length,methods,contrasts:{
    sign:contrast(a,get('reoriented'),get('carried')),
    compose:contrast(a,joint,get('joint','atomic')),
    simulation:contrast(a,joint,get('joint','simple')),
    transfer:contrast(a,joint,get('personal')),
    weighting:contrast(a,joint,get('uniform')),
    generate:contrast(a,joint,get('imported')),
    update:contrast(a,joint,get('fixed')),
    previous:contrast(a,joint,t=>score(t,t.context)),
    priorProjection:contrast(a,joint,t=>score(t,t.full)),
    interaction:contrast(a,t=>joint(t)-get('fixed')(t),t=>get('personal')(t)-(t.both?1:.5))}};
}
export function main(){
  const prefix=read(evidence+'U565c-circumstances.json.gz'),control=read(evidence+'U565b-swaps.json.gz');
  const {summary:prev,...old}=read(evidence+'U565d-order.json.gz');
  assert.equal(prev.proof,digest(old));assert.equal(prev.parent,control.summary.proof);
  const {identities}=read(evidence+'U28-bank.json.gz');
  const start=performance.now();
  const data=exercise(merge(prefix,control),identities),time=performance.now()-start;
  const cases=trials(data,old);
  const detail=data.worlds.flatMap(w=>w.steps.map(t=>t.plan.expanded));
  const summary={parent:prev.proof,proof:digest(data),protocol:digest(read(evidence+'U566a-protocol.json')),
    all:summarize(cases),prior:summarize(cases.filter(t=>!t.seen)),later:summarize(cases.filter(t=>t.seen)),
    counts:{episodes:detail.length,prior:data.groups.map(t=>[t.full.atoms,t.full.crossed]),
      localAtoms:sum(detail,t=>t.atoms),localCompositions:sum(detail,t=>t.crossed),
      generated:sum(detail,t=>t.novel),decisions:detail.filter(t=>t.rules.joint.length).length,
      compound:detail.filter(t=>t.rules.joint.some(q=>q.spec.length>1)).length}};
  if(process.argv.includes('--save')){
    save(evidence+'U566b-orientation.json',summary);save(evidence+'U566b-orientation.json.gz',{summary,...data});
  }
  console.log(time.toFixed(),summary.counts);
  for(const [k,r]of Object.entries(summary.all.methods))console.log(k,Object.entries(r).map(([n,t])=>n+' '+t.credit).join(' '));
  for(const [k,t]of Object.entries(summary.all.contrasts))console.log(k,t.delta,t.better,t.worse,t.withoutBest);
}
if(import.meta.main)main();
