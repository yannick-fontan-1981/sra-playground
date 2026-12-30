import test from 'node:test';
import assert from 'node:assert/strict';
import {check,digest,read,sum} from '../../scripts/unified/harness.mjs';
import {cohort,pairing} from '../../scripts/unified/coupling-comparison.mjs';
import {isolate,controls} from '../../scripts/unified/isolated-roles.mjs';

const evidence=read('docs/unified/evidence/U608k-isolated.json.gz');
test('The four orthogonal interventions use the same public openings and no external proposals',async()=>{
  assert.deepEqual(evidence.roster,cohort);
  assert.equal(cohort.length,10);
  await assert.rejects(()=>isolate('not-admitted',{}));
  assert.deepEqual(evidence.summaries.map(x=>x.name),Object.keys(controls));
  for(const [i,arm]of evidence.summaries.entries()){
    assert.deepEqual(arm.settings,controls[arm.name]);
    assert.deepEqual(arm.records.map(r=>r.code),cohort);
    for(const [k,r]of arm.records.entries()){
      check(r);
      const control=evidence.summaries[0].records[k];
      assert.equal(r.opening,control.opening);
      assert.equal(r.seed,control.seed);
      assert.equal(r.decisions.length,r.steps.length);
      assert.equal(r.proof.count,r.steps.length);
      assert.equal(r.proof.won,r.won);
      assert.equal(r.proof.hash,digest(r.steps));
      assert.equal(r.stats.foreign,0);
      assert.equal(r.stats.onPlan,r.won);
      if(arm.settings.noProbe)assert.equal(r.stats.tests,0);
      if(i>=2)assert.equal(r.stats.forgotten,0);
      for(const [j,step]of r.decisions.entries()){
        assert.equal(step.q.ref,j);
        assert.equal(step.proof.law,'coupled');
        assert.equal(step.credit,r.proof.reached.includes(j+1));
        if(step.credit)assert(step.terminal);
      }
    }
  }
});
test('A greater number of experiments need not translate into a better autonomous result',()=>{
  const scores=evidence.summaries.map(x=>sum(x.records,t=>t.won));
  assert.deepEqual(scores,[1,1,13,11]);
  assert.equal(scores[3]-scores[2]-scores[1]+scores[0],-2);
  assert.equal(sum(evidence.summaries,x=>x.moves),1445);
});
test('Only equal inputs and identical prefixes allow attribution at the first different action',()=>{
  const first={level:1,action:2,after:'a'};
  const a={won:1,steps:[first,{level:1,action:1}],intents:[{}, {relation:'initial'}]};
  assert.equal(pairing(a,a).first,null);
  assert.throws(()=>pairing(a,{...a,opening:'changed'}));
  assert.throws(()=>pairing(a,{...a,steps:[{...first,after:'changed'}]}));
  const {first:at,after}=pairing(a,{...a,steps:[first,{level:1,action:3}]});
  assert.equal(at,2);assert.equal(after.action,3);
});
