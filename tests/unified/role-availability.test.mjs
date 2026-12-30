import assert from 'node:assert/strict';
import test from 'node:test';
import {count,opening,separate,readSample} from '../../scripts/unified/role-availability.mjs';
import {subset} from '../../scripts/unified/condition-admissions.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const receipt=()=>read('docs/unified/evidence/U615a-availability.json.gz');
test('Only credited development episodes are eligible for the diagnosis',()=>{
  const sample=receipt();
  assert.deepEqual(sample.rows.map(t=>t.code),subset('development'));
  assert.deepEqual(count(sample.rows),sample.groups);
  assert.equal(sample.rows.flatMap(t=>t.results).reduce((n,t)=>n+t.steps,0),7153);
  assert.throws(()=>readSample('absent',subset('confirmation')[0]));
  assert.equal(opening(undefined,[6]),'menu');
  assert.deepEqual(separate([{}, {credit:true},{credit:true}]).map(t=>t.length),[2,1]);
  assert.throws(()=>separate([{credit:true},{}]));
});
test('Acquiring a displacement does not identify a target or certify causal control',()=>{
  const {groups,rows}=receipt();
  assert.deepEqual(['menu','layout','purpose','arity','ready','all'].map(k=>groups[k].episodes),[104,78,13,0,75,270]);
  const gaps=rows.flatMap(t=>t.results.filter(x=>x.first==='layout'||x.first==='purpose'));
  assert.equal(gaps.filter(t=>t.eligible).length,67);
  assert.equal(gaps.filter(t=>t.located).length,52);
  assert.equal(gaps.filter(t=>t.deferred).length,49);
  for(const t of gaps){
    if(t.located)assert(t.since>=2);
    assert.equal(t.opportunities,t.predicted+t.other+t.stable+t.unknown);
    assert(t.opportunities<=t.eligible);
  }
  const sum=k=>gaps.reduce((n,t)=>n+t[k],0);
  assert.deepEqual(['opportunities','predicted','stable','other','unknown'].map(sum),[1360,1024,38,49,249]);
});
