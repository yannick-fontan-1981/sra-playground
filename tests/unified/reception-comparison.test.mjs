import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';
const source='253ca9f31668d7d9f3400d37438ba5fa1ca3236a';
function study(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  assert.deepEqual([...new Set(Object.values(x.sources))],[source]);
  const pairs=verifyComparison(x);
  assert(pairs('transferable','plainTransfer').differences.every(t=>t.equal&&t.review));
  const same=(a,b)=>x.arms[a].records.every((r,i)=>x.arms[b].records[i].hash===r.hash);
  return {x,pairs,same};
}

test('U679 a correct material prior need not shorten an independent run from the opening',()=>{
  const {x,pairs,same}=study('U679b');
  assert.equal(Object.values(x.arms).reduce((n,t)=>n+t.metrics.actions,0),27340);
  for(const [k,v]of Object.entries(x.arms)){
    assert.equal(v.metrics.won,56);
    const revised=['transferable','quietTransfer','plainTransfer','receiver','visibleTone'].includes(k);
    assert(same(revised?'transferable':'stock',k));
    assert.equal(v.metrics.actions,revised?2735:2733);
  }
  const diff=pairs('stock','transferable').differences.filter(r=>!r.equal);
  assert.deepEqual(diff.map(t=>t.code),['SS06']);
  const path=k=>x.sequences[x.arms[k].records.find(w=>w.code==='SS06').hash];
  const a=path('stock'),b=path('transferable');
  assert.deepEqual(a.slice(0,51),b.slice(0,51));
  assert.deepEqual([a[51].action,b[51].action],[6,5]);
});

test('U679 earlier inference and revision after receipt have different opportunity costs',()=>{
  const {at,code,anchor,runs,repetitions,source:freeze}=read('docs/unified/evidence/U679c-reception.json.gz');
  assert.equal(freeze,source);
  const w=read('docs/unified/evidence/U678b-recovery.json.gz').sources.find(t=>t.code===code);
  const trial=w.trials.find(t=>t.at===at&&t.profile==='local');
  assert.deepEqual([at,code,anchor,runs.length,repetitions],[40,'SS06',w.hash,18,2]);
  const run=(arm,freeze=false)=>runs.find(t=>t.arm===arm&&t.freeze===freeze);
  const moment=(arm,n)=>run(arm).trace.find(t=>t.n===n);
  const suffix=run('prior',true).trace.filter(t=>t.n>=at);
  assert.deepEqual(suffix.map(t=>t.command),trial.prior.commands);
  assert.deepEqual(suffix.map(t=>t.result.after),trial.result.observed);
  assert.equal(runs.reduce((n,t)=>n+2*(at-1+t.accepted),0),2024);
  for(const r of runs){
    const success=['early','combined','direct','centre'].includes(r.arm);
    assert.equal(r.credit,success);
    assert.equal(r.accepted,success?20:r.freeze?19:11);
    assert.deepEqual(r.future,run(success?'combined':'prior').future);
    for(const step of r.trace){
      if(step.n<at)assert.equal(step.result.after,w.path[step.n-1].after);
      if(step.n>=at&&step.command&&!r.freeze)assert.deepEqual(step.command,step.proposal);
    }
  }
  const hypothesis=moment('combined',28).receiving;
  assert.deepEqual(hypothesis.choices.map(t=>[t.source,t.floor,t.excluded]),[[86,'gap',true],[105,'ground',false]]);
  assert.equal(hypothesis.selected,1);
  assert.equal(moment('passive',28).receiving.switched,false);
  assert.equal(moment('withheld',28).receiving.selected,-1);
  const late=moment('late',50);
  assert.deepEqual([late.command.d,moment('combined',50).command.d],[5,3]);
  assert.deepEqual(run('late').future.slice(0,10),run('combined').future.slice(0,10));
  assert.equal(moment('prior',50).result.review.status,'unconfirmed');
  assert.equal(late.result.review.status,'revised');
  const witness=late.forecast[0].conversion,res=late.result.review.outcomes[0].conversion;
  assert.deepEqual([witness.departure.site,witness.arrival.site],[105,86]);
  assert(res.matches&&res.installed.matches);
  assert.deepEqual(witness.before.values,[13,13,13,13]);
  assert.deepEqual(witness.image.values,[1,1,1,1]);
  assert.deepEqual(res.after.values,[3,3,3,3]);
  assert.deepEqual(res.installed.values,[13,13,13,13]);
  assert.equal(moment('late',51).reason,'search-limit');
  const charge=run('late').searches.at(-1);
  assert.deepEqual([charge.allowance.walks,charge.after.walks,charge.after.search],[2,0,46139]);
});
