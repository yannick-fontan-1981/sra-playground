import assert from 'node:assert/strict';
import test from 'node:test';
import {digest,read,sum} from '../../scripts/unified/harness.mjs';
import {qualify,project} from '../../scripts/unified/transport-widening.mjs';
import {questions} from '../../src/gsa/factors/variations/index.mjs';
import {runCases} from '../../scripts/unified/widening-examples.mjs';

const base='docs/unified/transport/';
const result=read(base+'widening.json.gz');
test('the historical syllabus stays frozen and all source decisions are traceable, once each',()=>{
  assert.equal(digest(qualify()),digest(result));
  assert.equal(result.ancestry.previous,'7beabc6ac10e6fc1bc00243df7f6d2777c0547842451c07729904c9445707aaa');
  const source=result.rows.filter(t=>t.provenance.kind==='source');
  assert.equal(source.length,20);
  assert(source.every(t=>!t.provenance.hid));
  const positions=result.rows.flatMap(t=>t.provenance.hid?.events??[]).sort((a,b)=>a-b);
  assert.deepEqual(positions,Array.from({length:7746},(_,i)=>i+1));
  assert.deepEqual(result.ancestry.levels.map(t=>t.reviewed),read(base+'teacher.json.gz').runs.map(t=>t.actions));
  assert.equal(sum(result.ancestry.levels,t=>t.undo),15082);
  assert.equal(result.tests.correct,64);
});
test('a non-comparable measurement does not acquire a method score or an application',()=>{
  assert.equal(result.rows.length,32);
  for(const r of result.rows){
    assert.deepEqual(r.axes.map(t=>t.axis),questions);
    assert(r.axes.every(t=>t.model&&t.principle.status));
    for(const {applied,principle:{status,pair}} of r.axes){
      if(!applied)assert.notEqual(status,'distinguished');
      if(status==='distinguished'){
        assert.equal(pair.length,2);
        assert.notDeepEqual(pair[0],pair[1]);
      }
    }
  }
  for(const row of result.summary){
    assert.equal(row.asked,row.distinguished+row.noContrast+row.unknown);
  }
  assert.equal(result.outbound.examined,32*207);
  assert.equal(result.inbound.examined,32*207);
  assert.deepEqual(result.applications.map(t=>[t.from,t.actionChanged]),[['eviter',true],['eviter',false],['liberer',false]]);
});
test('a changed expectation is detected, a collapsed comparison or unknown signature is rejected',()=>{
  const row=read(base+'contrats.json').gestures.find(x=>x.key==='eviter');
  const swap={...row,expected:row.contrast,contrast:row.expected};
  assert.equal(runCases([project(swap,'gesture')]).confused,2);
  assert.throws(()=>project({...row,expected:row.contrast},'gesture'));
  assert.throws(()=>project({...row,contract:{...row.contract,to:'unexpected'}},'gesture'));
});
