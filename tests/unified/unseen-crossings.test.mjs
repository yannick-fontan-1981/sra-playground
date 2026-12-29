import test from 'node:test';
import assert from 'node:assert/strict';
import {regularities,untestedPairs,JointChange} from '../../src/gsa/factors/unseen-crossings.mjs';
import {contexts} from '../../scripts/unified/scope-intervention.mjs';
import {fields,run} from '../../scripts/unified/crossed-measures.mjs';
import {details,returnOptions} from '../../scripts/unified/balanced-loops.mjs';
import {count} from '../../scripts/unified/test-approach-loops.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

test('contrasts require two separately witnessed changes, not just two coexisting unknowns',()=>{
  const earlier=contexts(0),prior=contexts(1).concat(contexts(2));
  const fieldsWithNoise=fields.concat('missing','constant');
  const rules=regularities(fieldsWithNoise,earlier.map(t=>({...t,constant:true})));
  assert.equal(rules.length,2);
  const f=contexts(3)[0];
  assert.equal(untestedPairs(rules,prior,f).length,1);
  assert.equal(untestedPairs(rules,contexts(1),f).length,0);
  assert.equal(untestedPairs(rules,prior.concat(f),f).length,0);
  assert.equal(untestedPairs(rules,prior,{...f,first:null}).length,0);
  assert.equal(regularities(fields,earlier.map(t=>({...t,first:!t.first}))).filter(r=>!r.same).length,1);
});
test('a joint reading can license a new forecast without guessing the other possible output',()=>{
  const prior=contexts(1).concat(contexts(2));
  const targets=contexts(3).map((facts,i)=>({facts,prediction:i<2,restore:1}));
  const study=new JointChange(fields,contexts(0),prior,targets);
  assert.equal(study.forecast(targets[0]),undefined);
  assert.equal(study.advise([targets[0]],targets.slice(1),2).best,undefined);
  assert.equal(study.advise([targets[0]],targets.slice(1),3).best.probe,targets[1]);
  study.record(targets[1],false);
  assert.equal(study.forecast(targets[0]),false);
  assert.equal(study.forecast(targets[2]),undefined);
  study.record(targets[0],true);
  assert.equal(study.rivals.length,0);
  assert.equal(study.forecast(targets[1]),undefined);
});
test('an unseen exceptional input can defeat every correction from a neighbouring input',()=>{
  const r=run();
  assert.deepEqual(r,read(evidence+'U404c-contrasts.json'));
  assert.equal(r.arms.singular.observe.wrong,r.arms.reverse.observe.correct);
  assert(r.arms.reverse.observe.unknown>0);
});
test('replacements maintain duration and the projected position at the start of the suffix',()=>{
  const cells=[{p:[0,0]},{p:[1,0]},{p:[2,0]}];
  const board={cells,at:([x,y])=>!y&&cells[x]};
  const path=[{action:3,position:0}];
  const plans=returnOptions({kind:'test',initial:1,path},board,[1,2,3,4],[4,3]);
  assert.equal(plans.length,2);
  for(const p of plans){
    assert.equal(p.path[1].position,1);
    assert.deepEqual(p.path.slice(2),path);
    assert.equal(p.path.length,3);
  }
});
test('both physical loop experiments reconcile the reference, cost and occurrence totals',()=>{
  for(const [before,after]of [['U403b-loops','U403c-execution'],['U403d-design','U403d-replacements']]){
    const plan=read(evidence+before+'.json'),result=read(evidence+after+'.json');
    assert.equal(digest(plan),result.source);
    assert.deepEqual(count(result.rows).groups,result.groups);
    assert.equal(result.paid,result.prefixes+2*result.actions);
    assert.equal(result.rows.flatMap(t=>t.outcomes).length,plan.rows.flatMap(t=>t.queries).length);
    if(result.details){
      assert.deepEqual(details(result,plan),result.details);
      for(const row of result.rows)for(const v of row.outcomes)if(v.kind.endsWith('-observed')){
        assert.equal(v.stop,'credit');assert.equal(v.difference.other+v.difference.inside,0);
      }
    }
  }
});
