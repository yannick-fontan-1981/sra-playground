import test from 'node:test';
import assert from 'node:assert/strict';
import {jointCriteria,PossibleEnds,discriminateChoice} from '../../src/gsa/factors/possible-ends.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {patterns,readPossibility,imagine,namePossibility} from '../../src/gsa/factors/possibilities.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

test('new active policy has an exact withdrawal and is the previous native reference plus one switch',()=>{
  const reference=configuration('factoredrivalgoals');
  const current=configuration('factoredpossibleends');
  assert.deepEqual({...reference,possibleEnds:true},current);
  assert.deepEqual(reference,configuration('factoredpossibleendswithoutgoalgrammar'));
  assert(supportedPolicy('counted-factoredpossibleends'));
});
test('one template per symmetry class, independent of the names of the two effects',()=>{
  const prior=jointCriteria(),keys=new Set();
  const available=imagine({width:2,memory:2,weight:7});
  for(const row of prior){
    const op=available.book.find(t=>namePossibility(t.t)===row.condition);
    assert(op);
    for(const h of patterns(2,2)){
      assert.equal(readPossibility(op.t,h),row.letters.every(t=>h[t.ago][t.letter]===t.holds));
    }
    const forms=[0,1].map(flip=>row.letters.map(t=>[flip^t.letter,t.ago,+t.holds].join()).sort().join('/'));
    assert(!forms.some(k=>keys.has(k)));
    forms.forEach(k=>keys.add(k));
  }
  assert(prior.some(t=>t.lag===2));assert(prior.some(t=>t.letters.length===3));
});
test('reject sufficient conditions only with measured counterexamples, invalidate after realization without credit',()=>{
  const ledger=new PossibleEnds(['u','v']);
  const conjunction=f=>!f.terms.some(t=>t.ago||!t.holds);
  ledger.observe({u:true,v:false},'first');
  ledger.observe({v:true},'missing');
  assert(!ledger.frontier().some(conjunction));
  ledger.observe({u:false,v:true},'second');
  const active=ledger.frontier().filter(conjunction);
  assert(active.length);
  assert(!ledger.question(active,{u:.96}));
  const result=ledger.question(active,{u:.95,v:.89});
  assert.deepEqual(new Set(result.witnesses),new Set(['first','second']));
  assert(ledger.observe({u:true,v:true},'third',result).refuted);
  assert(!ledger.frontier().some(conjunction));
  ledger.interrupt();assert(!ledger.frontier().some(t=>t.terms.some(q=>q.ago>0)));
  assert(!ledger.frontier().some(conjunction));
  const ended=ledger.observe(undefined,'end',result,true);
  assert(ended.credit);assert.equal(ended.realized,null);
});
test('physical commitments, repetition, unknown projections and information ties protect the prior action',()=>{
  const led=new PossibleEnds(['u','v'],jointCriteria().filter(t=>!t.lag));
  led.observe({u:true,v:false},'first');led.observe({u:false,v:true},'second');
  const a={id:'a',utility:1,p:{u:.9,v:.1}},b={id:'b',utility:.8,p:{u:.9,v:.9}};
  const choose=(old,alternative,trial)=>discriminateChoice(led,[old,alternative],old,t=>t.id,trial,t=>t.p);
  const tried=t=>t===a;
  assert(!choose(a,b,()=>false));assert(!choose(a,b,()=>true));
  assert(!choose({...a,route:[1,2]},b,()=>true));
  assert(!choose(a,{...b,route:[1]},tried));
  assert(!choose(a,{...b,p:{}},tried));
  assert(!choose(a,{...b,p:a.p},tried));
  assert.equal(choose(a,b,tried).choice,b);
});
