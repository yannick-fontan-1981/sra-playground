import assert from 'node:assert/strict';
import test from 'node:test';
import {questionGroups} from '../../scripts/unified/review-subsets.mjs';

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
  for(const [suffix,flag]of Object.entries({episodetests:'episodeTests',timeconditions:'timeTests',
    sequencetrials:'sequenceTrials',mobilitytrials:'mobilityTrials',tabletrials:'tableTrials'})){
    const cut=name+'without'+suffix;
    assert(supportedPolicy('counted-'+cut));
    assert.equal(full[flag],true);
    assert.deepEqual(configuration(cut),{...full,[flag]:false});
  }
  assert(!supportedPolicy('counted-'+name+'withoutany'));
});
