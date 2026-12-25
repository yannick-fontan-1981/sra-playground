import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Forecaster} from '../../src/gsa/factors/forecaster.mjs';
import {judgesFor} from '../../scripts/unified/teach-cases.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('evidence for both interventions is drawn from other groups and contains only trees',()=>{
  const a=read(evidence+'U99-judges.json.gz'),groups=read(evidence+'U83-analogy.json.gz');
  for(const [i,f]of a.folds.entries()){
    assert.deepEqual(f.test,groups.folds[i].test);
    assert.deepEqual(f.donors,groups.folds[i].donors);
    assert(f.donors.every(c=>!f.test.includes(c)));
    assert.deepEqual(judgesFor(f.test[0]),f.models);
  }
  assert.throws(()=>judgesFor('unknown'));
});
test('judgements, grammar and influence are separately removable',()=>{
  const current=configuration('factoredcases');
  const previous=configuration('factoredsurvey');
  assert.deepEqual(configuration('factoredcaseswithoutcases'),previous);
  for(const [name,option]of Object.entries({judges:'localCases',exemplars:'noExemplars',
    counterparts:'noCounterparts',conjunction:'noJoin',ordering:'noOrder',literals:'noToken',
    cardinality:'noCardinality',prudence:'undamped',decision:'observeCases'})){
    assert.deepEqual(configuration('factoredcaseswithout'+name),{...current,[option]:true});
  }
  assert.throws(()=>new Forecaster(undefined,undefined,current,{}));
});
test('low confidence has a small effect on action value even after a change of forecast',()=>{
  const engine=options=>{
    const leaf=belief=>({belief,yes:3,no:1});
    const f=new Forecaster(undefined,undefined,{cases:true,...options},
      {chosen:leaf(.52),competing:leaf(.75)});
    f.experiments.ask=()=>[{name:'ahead',answer:{label:true,refs:[1,2,3,4],program:{tests:[]}}}];
    f.question=()=>({probability:.18});
    return f.contrast({}, {d:1}, {})[0];
  };
  const t=engine({});
  assert.equal(t.probability,.52);
  assert(t.used&&t.decision>.18&&t.decision<.2);
  assert.equal(engine({undamped:true}).decision,.52);
  assert.equal(engine({observeCases:true}).decision,.18);
});
