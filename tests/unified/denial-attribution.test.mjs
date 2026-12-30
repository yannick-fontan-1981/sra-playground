import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/harness.mjs';
import {compareDenials,passivePolicy,maskedDenials} from '../../scripts/unified/denial-attribution.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const policy='counted-factoredanchoreddenials';
function run(code,active,changes=true){
  const steps=[{action:1,level:1},{action:2,level:1},{action:active&&changes?4:3,level:1}];
  const denial={active,candidate:'3',alternative:'4',different:active&&changes,relation:'test',other:'seek',
    pledge:'observable',selected:active&&changes?'4':'3',censored:1,
    witnesses:[{input:'1',ref:'t0'},{input:'2',ref:'t1'}]};
  const won=+(active&&changes);
  return {code,steps,hash:digest(steps),policy:active?policy:passivePolicy(policy),won,finished:!!won,
    source:'same',view:'native',opening:'opening',levels:1,seed:1,memoryDigest:'same',fingerprint:'common',
    intents:[{},{},{denial,denialReading:{issued:true,credit:!!won}}],learning:{denials:{diverted:+active}}};
}
test('The passive control keeps perception and scale and only withdraws the power to defer',()=>{
  for(const stem of ['scoped','anchored','continued','sustained','prompt','unbound']){
    const id='counted-factored'+stem+'denials';
    assert.equal(passivePolicy(id),id+'withoutusedenials');
    const flags=k=>configuration(k.replace('counted-',''));
    const a=flags(id),b=flags(passivePolicy(id));
    assert(a.readDenials&&a.useDenials&&b.readDenials&&!b.useDenials);
    for(const key of ['oneDenial','bindDenials','anchorDenials','followAlternatives'])assert.equal(a[key],b[key]);
  }
  for(const id of ['counted-factoredobserveddenials','counted-factoredtestedfocus','other'])assert(!passivePolicy(id));
});
test('Changing the first choice and winning are checked separately from a later divergence',()=>{
  const a=[run('a',true),run('b',true,false)],b=[run('a',false),run('b',false,false)];
  const s=compareDenials(a,b);
  assert.equal(s.paired,2);assert.equal(s.immediate,1);assert.equal(s.same,1);
  assert.equal(s.firstLevelGain,1);assert.equal(s.firstLevelLoss,0);
  assert.equal(s.gamesWon,1);assert.equal(s.unattributed,0);
  assert.throws(()=>maskedDenials(a,b));
  a[0].intents[0]=a[0].intents[2];
  assert.equal(compareDenials(a,b).delayed,1);
  assert.equal(compareDenials(a,b).immediate,0);
});
test('Mismatched receipts or premises cannot support a contribution',()=>{
  for(const corrupt of [r=>r.seed++,r=>r.memoryDigest='other',r=>r.source='other',
    r=>r.intents[2].denial.witnesses[0].input='unknown',r=>r.intents[2].denial.pledge='other',
    r=>r.hash='mistake',r=>r.steps[0].action=4]){
    const a=[run('a',true),run('b',true,false)],b=[run('a',false),run('b',false,false)];
    corrupt(a[0]);
    assert.throws(()=>compareDenials(a,b));
  }
});
