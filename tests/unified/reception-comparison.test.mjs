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

test('U681 identical public prefix, material revision and a borrowed operation with an earlier contrast',()=>{
  const z=read('docs/unified/evidence/U681c-resumption.json.gz');
  assert.equal(z.source,'e3c7a76f1292e8371c2be12d5d8c02e9ba7585fa');
  const w=read('docs/unified/evidence/U678b-recovery.json.gz').sources.find(t=>t.code===z.code);
  assert.deepEqual([z.anchor,z.at,z.repetitions,z.runs.length],[w.hash,40,2,14]);
  assert.equal(z.runs.reduce((n,t)=>n+2*(39+t.accepted),0),1604);
  const arm=k=>z.runs.find(t=>t.arm===k);
  const at=(k,i)=>arm(k).trace.find(t=>t.n===i);
  for(const r of z.runs){
    assert.equal(r.freeze,false);
    for(const point of r.trace){
      if(point.n<z.at)assert.equal(point.result.after,w.path[point.n-1].after);
      else if(point.command)assert.deepEqual(point.command,point.proposal);
    }
    assert.equal(r.credit,['both','direct','shorter','early','prevent'].includes(r.arm));
  }
  const outcomes=['withOneChange','revised','analogous','both'].map(k=>+arm(k).credit);
  assert.deepEqual(outcomes,[0,0,0,1]);
  assert.equal(at('both',50).result.review.status,'revised');
  const active=at('both',51),measured=at('simulated',51);
  assert.deepEqual(active.effort,measured.effort);
  assert.deepEqual([active.command.d,measured.command.d],[3,2]);
  const t=active.justification;
  assert.deepEqual(t.existing,[2,1]);
  assert.deepEqual(t.proposed,[2,2]);
  assert.deepEqual([t.old.at,t.earlier.at,t.length,t.alternativeLength],[9,1,14,10]);
  assert.equal(t.test.method,'proposed');
  assert.deepEqual([t.work.walks,t.work.search,t.work.edges],[1,1472,10304]);
  assert.deepEqual([active.result.prior,active.result.left,active.result.valid],[5,1,[2]]);
  assert.deepEqual(at('both',52).actors.agents,[272,106]);
  assert.deepEqual(at('both',52).actors.mirrors,[105,275]);
  assert.deepEqual(at('simulated',59).result.valid,[0,2,3,4]);
  assert.equal(at('simulated',60).reason,'search-limit');
  const motion=k=>arm(k).trace.map(t=>[t.command,t.result?.after]);
  for(const k of ['direct','shorter','early'])assert.deepEqual(motion('both'),motion(k));
  assert.deepEqual([active.effort.walks,at('early',51).effort.walks],[0,2]);
  assert.equal(arm('prevent').accepted,20);
  assert.equal(arm('both').accepted,21);
});

function anticipation(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  assert.deepEqual([...new Set(Object.values(x.sources))],['e3c7a76f1292e8371c2be12d5d8c02e9ba7585fa']);
  const pairs=verifyComparison(x);
  assert(pairs('immediateAnalogy','plainAnalogy').differences.every(t=>t.equal&&t.review));
  const same=(a,b)=>x.arms[a].records.every((r,i)=>x.arms[b].records[i].hash===r.hash);
  return {x,pairs,same};
}

test('U681 from opening a copied role can spend the last opportunity for a distinct mechanism',()=>{
  const {x,same}=anticipation('U681b'),{arms}=x;
  assert.equal(Object.values(arms).reduce((n,t)=>n+t.metrics.actions,0),30009);
  for(const [k,v]of Object.entries(arms)){
    assert.equal(v.metrics.won,k==='priorLaw'?55:56);
    if(!['priorLaw','combinedAnalogy'].includes(k))assert(same('stock',k));
  }
  const record=(k,n)=>arms[k].records.find(t=>t.code===n);
  const offers=k=>record(k,'SS07').projections.find(t=>t.at===43).trials
    .map(t=>[t.laws,t.expanded,t.planned]);
  assert.deepEqual(offers('stock'),[[[2,0],506,undefined],[[2,1],1121,58]]);
  assert.deepEqual(offers('priorLaw'),[[[2,2],2562,undefined],[[2,0],506,undefined]]);
  assert.deepEqual([record('stock','SS07').won,record('priorLaw','SS07').won],[2,1]);
  assert.equal(arms.immediateAnalogy.metrics.expanded-arms.stock.metrics.expanded,12000);
  const alternative=record('immediateAnalogy','SS10').projections.find(t=>t.comparison);
  assert.deepEqual([alternative.at,alternative.comparison.old.at,alternative.comparison.status],
    [199,37,'unresolved']);
});

test('U679 the five additional credits share one transformed opening and a simpler cue',()=>{
  const {x,same,pairs}=study('U679d');
  assert.equal(Object.values(x.arms).reduce((n,t)=>n+t.metrics.actions,0),196878);
  assert(same('receiver','transferable')&&same('stock','readReceipt')&&same('stock','withholdOrigin'));
  const differences=pairs('stock','transferable').differences;
  assert.equal(differences.filter(t=>!t.equal).length,4);
  assert.deepEqual(differences.filter(t=>t.delta).map(t=>[t.code,t.view,t.delta]),[['SS06','anti',5]]);
  const r=k=>x.arms[k].records.find(t=>t.code==='SS06'&&t.view==='anti');
  assert.equal(r('visibleTone').hash,r('transferable').hash);
  const base=x.sequences[r('stock').hash],revised=x.sequences[r('transferable').hash];
  assert.deepEqual([base.length,revised.length],[35,226]);
  assert.deepEqual(base.slice(0,34),revised.slice(0,34));
  assert.deepEqual([base[34].action,revised[34].action],[4,1]);
  const before=x.observations[r('transferable').trace].find(t=>t.i===34).prior;
  assert.deepEqual(before.surface.reception.choices.map(t=>[t.source,t.excluded]),[[275,true],[294,false]]);
  assert.equal(before.surface.reception.selected,1);
});

test('U681 no independent change on the hundred views, unconditional copying loses ten credits',()=>{
  const {x,same}=anticipation('U681d'),{arms}=x;
  assert.equal(Object.values(arms).reduce((n,t)=>n+t.metrics.actions,0),244726);
  for(const [k,v]of Object.entries(arms)){
    const prior=k==='priorLaw',together=k==='combinedAnalogy';
    assert.equal(v.metrics.won,prior?499:together?514:509);
    if(!prior&&!together)assert(same('stock',k));
  }
  assert.equal(arms.immediateAnalogy.metrics.expanded-arms.stock.metrics.expanded,36000);
  const historical=read('docs/unified/evidence/U679d-projects.json.gz').arms.receiver;
  assert.deepEqual(arms.combinedAnalogy.records.map(r=>r.hash),historical.records.map(r=>r.hash));
  const lost=arms.priorLaw.records.filter((r,i)=>r.won!==arms.stock.records[i].won);
  assert.equal(lost.length,10);
  assert(lost.every(r=>r.code==='SS07'&&r.won===1));
});
