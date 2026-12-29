import assert from 'node:assert/strict';
import test from 'node:test';
import {questionGroups,experiments,contrasts} from '../../scripts/unified/review-subsets.mjs';

test('question counts separate both sides and extra families from the original register',()=>{
  const t=(id,initial,m,p)=>({id,initial,paths:{M:{axes:m},P:{axes:p}}});
  const first=t('W001',true,['left','right'],['right']);
  const later=t('W208',false,['right'],['left']);
  const group=questionGroups([later,first,{id:'W002',initial:true,paths:{}}],['left','right']);
  assert.deepEqual(group.initial,{size:2,possible:4,model:2,principle:1,both:1,
    results:[{axis:'left',model:1,principle:0,both:0},{axis:'right',model:1,principle:1,both:1}]});
  assert.equal(group.extra.possible,2);assert.equal(group.extra.both,0);
  assert.throws(()=>questionGroups([first,first],['left','right']));
  assert.throws(()=>questionGroups([first],['left']));
  assert.throws(()=>questionGroups([t('W001',true,['right','right'],['left'])],['left','right']));
});

test('only one declared decision factor changes in each masked comparison',async()=>{
  const {configuration}=await import('../../src/gsa/factors/agent.mjs');
  const {supportedPolicy}=await import('../../scripts/unified/graduate-register.mjs');
  const name='factoredcoupledchecks';
  const full=configuration(name);
  const controls={latticeviews:'latticeViews',consumers:'consumerTests',needstudy:'studyNeeds',
    needchoice:'useNeeds',visibleprofiles:'visibleProfiles',serviceconditions:'serviceTests',
    episodetests:'episodeTests',timeconditions:'timeTests',scopedprograms:'scopedPrograms',
    sequencetrials:'sequenceTrials',mobilitytrials:'mobilityTrials',tapetrials:'tapeTests',
    tabletrials:'tableTrials',coupledchecks:'coupledChecks'};
  let prior=configuration('factoredframecomparisons');
  for(const [suffix,flag]of Object.entries(controls)){
    const step=configuration('factored'+suffix);
    assert.equal(prior[flag],false);
    assert.deepEqual(step,{...prior,[flag]:true});
    prior=step;
    const cut=name+'without'+suffix;
    assert(supportedPolicy('counted-'+cut));
    assert.equal(full[flag],true);
    assert.deepEqual(configuration(cut),{...full,[flag]:false});
  }
  assert.deepEqual(prior,full);
  assert(!supportedPolicy('counted-'+name+'withoutany'));
  assert(!supportedPolicy('counted-'+name+'withouttapetrialssequencetrials'));
});

test('only a same-source one-option control estimates a signed marginal effect',()=>{
  const on={tag:'t',policy:'counted-factoredcoupledchecks',source:'a'.repeat(40),history:'prior',
    cohort:'panel',manifest:'b'.repeat(64),trajectory:'c'.repeat(64),footprint:'d'.repeat(64),
    totals:{games:138,levels:931,finished:61,won:447,gestures:16028}};
  const off={...on,tag:'b',policy:on.policy+'withoutsequencetrials',trajectory:'e'.repeat(64),
    footprint:'f'.repeat(64),totals:{...on.totals,finished:60,won:442,gestures:16002}};
  const compare=changes=>contrasts([on,{...off,...changes}]);
  assert.deepEqual(compare({}),[{on:'t',off:'b',key:'sequencetrials',label:experiments.sequencetrials,
    scores:false,moves:false,games:1,levels:5,actions:26}]);
  const tie=compare({totals:on.totals})[0];
  assert.equal(tie.actions,0);assert(!tie.moves);assert(!tie.scores);
  assert.throws(()=>compare({footprint:on.footprint}));
  assert.throws(()=>compare({trajectory:on.trajectory}));
  for(const k of ['source','manifest','history','cohort','policy','families'])assert.deepEqual(compare({[k]:'different'}),[]);
  assert.deepEqual(compare({totals:{...off.totals,games:137}}),[]);
  assert.deepEqual(compare({policy:off.policy+'timeconditions'}),[]);
  assert.throws(()=>contrasts([on,off,{...on,tag:'third',trajectory:'7'.repeat(64)}]));
});

test('only the declared register and table factorial baseline joins the single controls',async()=>{
  const {configuration}=await import('../../src/gsa/factors/agent.mjs');
  const {supportedPolicy}=await import('../../scripts/unified/graduate-register.mjs');
  const full='factoredcoupledchecks',without=full+'withouttapetrialstabletrials';
  assert(supportedPolicy('counted-'+without));
  assert(!supportedPolicy('counted-'+full+'withoutsequencetrialstabletrials'));
  assert.deepEqual(configuration(without),{...configuration(full),tapeTests:false,tableTrials:false});
  assert.deepEqual(contrasts([{policy:'counted-'+without}]),[]);
});

test('signed factorial contrasts require four independent arms from the same decision source',async()=>{
  const {interactions}=await import('../../scripts/unified/review-subsets.mjs');
  const arm=(tag,suffix,finished,won,gestures)=>({tag,policy:'counted-factoredcoupledchecks'+suffix,
    cohort:'panel',history:'fixed',manifest:'c'.repeat(64),source:'d'.repeat(40),
    totals:{games:10,levels:42,finished,won,gestures},cost:{undo:1,reset:0},
    footprint:tag.repeat(64),trajectory:tag.repeat(64)});
  const base=arm('0','withouttapetrialstabletrials',4,17,95);
  const a=arm('1','withouttabletrials',5,19,94);
  const b=arm('2','withouttapetrials',6,20,96);
  const both=arm('3','',8,21,94);
  const check=(extra={})=>interactions([b,a,base,{...both,...extra}]);
  const [v]=check();
  assert.deepEqual(v.tags,['0','1','2','3']);
  assert.deepEqual(v.games,{values:[4,5,6,8],a:1,b:2,aGivenB:2,bGivenA:3,interaction:1});
  assert.equal(v.gestures.interaction,-1);assert.equal(v.levels.interaction,-1);
  for(const k of ['manifest','cohort','history','source','families'])assert.deepEqual(check({[k]:'other'}),[]);
  assert.deepEqual(interactions([base,a,b]),[]);
  assert.throws(()=>check({trajectory:b.trajectory}));
  assert.throws(()=>check({footprint:base.footprint}));
  assert.throws(()=>check({tag:'2'}));
  assert.throws(()=>interactions([base,a,b,both,{...a,trajectory:b.trajectory}]));
});
