// Compare the pilot's hypotheses with externally replayed interventions.
// A formal endpoint, an admissible path, and an observed credit answer
// different questions. Never feed the result of the replay to the pilot.
import assert from 'node:assert/strict';
import {read,save,evidence,sum} from './harness.mjs';
import {evaluate,series} from './success-paired.mjs';
import {probe,inspectPrograms} from './success-programs.mjs';
import {isolateCase,apply} from '../../src/gsa/factors/cases.mjs';
import {sameSequence} from '../../src/gsa/factors/collections.mjs';

const subset=(data,c)=>data.filter(t=>t.row.code===c);
const original=data=>data.find(t=>t.row.view==='native'&&!t.row.policy.includes('without'));
const saved=n=>read(evidence+n+'.json.gz');
const revision=d=>d.modelReceipt?.itinerary?.find(v=>v.selected)?.network?.revision;
function assays(group){
  let readings=0,two=0,exceptions=0,rivals=0;
  for(const {decisions}of group)for(const d of decisions){
    const t=d.modeling.question.classification;
    if(!t?.separation)continue;
    const {claim:{program:p,label,rival},examples,query:{fields}}=t;
    assert.equal(apply(p,fields),label);
    assert.deepEqual(isolateCase(p,examples,fields),t.separation);
    assert(t.separation.complete);
    readings++;
    if(p.tests.length===2){
      two++;
      if(rival&&rival.label!==label)rivals++;
      for(const {witness:w}of t.separation.controls[0]){
        assert(w&&w.changed===0);exceptions++;
        assert.notEqual(examples[w.pass].label,examples[w.fail].label);
      }
    }
  }
  return {readings,two,exceptions,rivals};
}
function signals(data){
  const t=original(subset(data,'LOGI'));
  const past=saved('U211r-programs');
  const checked=inspectPrograms(saved('U211r-paired'),past).find(r=>r.code===t.row.code);
  const subject=past.find(r=>r.code===t.row.code);
  assert.equal(checked.source,t.row.hash);
  const lessons=t.decisions.flatMap(d=>revision(d)??[]);
  assert.equal(lessons.length,t.row.levels);
  let unknown=0,orders=0,modeled=0,supported=0,robust=0,missing=0;
  for(const [i,v]of lessons.entries()){
    const {replies}=subject.lessons[i];
    assert.equal(v.actions.length,checked.results[i].n);
    assert.equal(v.estimates.length,replies.length);
    assert.equal(v.path.proof.reference,true);
    for(const [j,{seq,value}]of v.estimates.entries()){
      const a=replies[j];assert.deepEqual(seq,a.seq);
      const end=seq.reduce((s,k)=>s^(1<<v.actions[k]),v.initial);
      assert.equal(seq.length,a.frames.length);
      if(value==null){unknown++;continue}
      assert.equal(value,a.frames.at(-1)?.credit??false);
      if(!v.observed.includes(end)){assert(v.modeled.includes(end));modeled++}
      supported++;
    }
    if(v.path.proof.covered)robust++;
    if(v.path.proof.reverse===true)orders++;
    missing+=v.path.proof.removals.filter(x=>x==null).length;
  }
  return {unknown,modeled,supported,orders,robust,missing,physical:checked.orders,
    withdrawals:checked.losses,locallyNecessary:checked.necessary,accepted:checked.success};
}
function phrases(data,studies){
  const source=subset(data,'SEQN');
  const {row,decisions}=original(source);
  const [measurement]=inspectPrograms(source,studies);
  const tested=[];
  for(const t of measurement.results){
    const q=decisions.filter((_,i)=>row.steps[i].level===t.level);
    const a=q.map(d=>d.modeling.question.course);
    const p=a[0].ordering.proof;
    // A sequence of requested letters is not a sequence of known
    // commands until the bindings have been observed and agree.
    if(!a.every(v=>v.binding&&v.choices.length===1)||
       !sameSequence(a[0].joint,a.map(x=>x.joint[0])))continue;
    const forecasts=[p.reference,p.reverse,...p.removals];
    const outcomes=[t.proof.reference,t.proof.reverse,...t.proof.removals];
    const matches=forecasts.map((v,j)=>v==null?null:v===outcomes[j]);
    tested.push({level:t.level,matches,reverse:t.proof.reverse});
  }
  return {trials:measurement.orders,paid:measurement.costs.paid,tested,
    supported:sum(tested,t=>t.matches.filter(x=>x===true).length),
    errors:sum(tested,t=>t.matches.filter(x=>x===false).length)};
}
export function inspectComponents(data,studies){
  const prior=read(evidence+'U211t-paired.json');
  assert.deepEqual(evaluate(data,prior.policies,series.U211t[2]),prior);
  for(const t of data.filter(t=>t.row.policy.includes('without')))for(const d of t.decisions){
    const q=d.modeling.question;
    assert(!q.classification?.separation&&!q.course?.ordering&&!revision(d));
  }
  const charts=subset(data,'CATL').filter(t=>!t.row.policy.includes('without'));
  return {panels:charts.map(t=>({view:t.row.view,...assays([t])})),signals:signals(data),phrases:phrases(data,studies)};
}
if(import.meta.main){
  const mode=process.argv[2]??'--check';
  const data=saved('U211t-paired'),path=evidence+'U211t-programs.json.gz';
  const studies=mode==='--write'?await probe(subset(data,'SEQN')):read(path);
  const result=inspectComponents(data,studies);
  if(mode==='--write')save(path,studies);else assert.equal(mode,'--check');
  console.log(JSON.stringify(result));
}
