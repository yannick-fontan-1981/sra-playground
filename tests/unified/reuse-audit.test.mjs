import test from 'node:test';
import assert from 'node:assert/strict';
import {accounting,instruction,jointCases,skillSummary} from '../../scripts/unified/reuse-audit.mjs';
import {arms} from '../../scripts/unified/teaching-removals.mjs';

test('ineligible or single-class probes do not become predictions',()=>{
  const scores={a:{n:1,top:.8,auc:.65,chance:.2},b:{n:0},c:{n:14,hit:.4,auc:.45,random:.2}};
  const s=skillSummary(scores);
  assert.equal(s.compared,2);
  assert.equal(s.unpaired,1);
  assert.equal(s.auc,.55);
  assert.equal(s.negative,1);
  assert.equal(s.positive,1);
  assert.equal(skillSummary({b:{n:0}}).auc,null);
  assert.throws(()=>skillSummary({x:{n:3,auc:1.01,top:.2,random:.5}}));
});

test('a cancellation of levels cannot hide a regression or masquerade as absence of change',()=>{
  const a=[
    {code:'A',from:1,to:3,net:2,complete:1,cost:7,divergence:2},
    {code:'B',from:3,to:1,net:-2,complete:-1,cost:-11,divergence:1},
    {code:'C',from:1,to:1,net:0,complete:0,cost:-4,divergence:3}];
  const s=accounting(a,['C','A','B']);
  assert.equal(s.net,0);assert.equal(s.altered,3);
  assert.deepEqual(s.gains,{A:2});assert.deepEqual(s.losses,{B:-2});
  assert.equal(s.sameScoreExtra,-4);
  assert.deepEqual(s.broken,['B']);assert.deepEqual(s.completed,['A']);
  assert.throws(()=>accounting(a,['A','D']));
  const entries=Object.fromEntries(arms.map(k=>[k,{changes:[{code:'A',net:k==='sites'||k==='all'?2:0}]}]));
  assert.equal(jointCases(entries).sites[0].marginal,0);
  assert.equal(jointCases(entries).all.length,0);
});

test('teacher support is held out by group and shape across all 27 learned trees',()=>{
  const {taught,external,trials,inventory}=instruction();
  assert.equal(Object.keys(trials).length,27);
  assert.equal(Object.keys(inventory).length,7);
  assert.equal(new Set([...taught,...external]).size,138);
  for(const t of Object.values(trials)){
    assert(t.compared>0);
    assert(!external.some(c=>c in t.scores));
  }
});
test('procedure contrasts identify their matched reference and disallow unknown removals',async()=>{
  const {procedures,contrastFor}=await import('../../scripts/unified/mechanism-audit.mjs');
  const {configuration}=await import('../../src/gsa/factors/agent.mjs');
  const keys=Object.values(procedures).flatMap(t=>t.split(' '));
  assert.equal(new Set(keys).size,59);
  for(const k of keys){
    assert(configuration('factoredtransactionwithout'+k));
    const ref=contrastFor(k);
    assert(ref==='full'||keys.includes(ref));
  }
  assert.equal(contrastFor('revisionrole'),'revision');
  assert.throws(()=>contrastFor('unused'));
});
test('matched procedure withdrawals distinguish reuse, regressions and observational aliases',async()=>{
  const {reuse,verify}=await import('../../scripts/unified/mechanism-audit.mjs');
  const {read,evidence}=await import('../../scripts/unified/harness.mjs');
  const data=read(evidence+'U80-mechanisms.json.gz');
  const study=reuse(data);
  const {tests}=verify(data);
  assert.equal(tests,59);
  assert.equal(study.all.positive.length+study.all.sameNet.length+study.all.same.length+study.all.worse.length,tests);
  assert(study.both.every(k=>study.all.many.includes(k)));
  assert(study.all.worse.includes('reception'));
  assert(study.equalScores.some(t=>t.includes('binding')&&t.includes('stability')));
  assert(!study.equalActions.some(t=>t.includes('binding')&&t.includes('stability')));
  assert(study.equalActions.some(t=>t.includes('reference')&&t.includes('substitution')));
});
