import test from 'node:test';
import assert from 'node:assert/strict';
import {interpret,induce,retrieve,compileProfiles} from '../../src/gsa/knowledge/common/induce-ports.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {law} from '../../scripts/unified/relational/port-observations.mjs';
import {tasks} from '../../scripts/unified/relational/port-tasks.mjs';
const limit=initialEffort();
test('calibration requires a controlled change, occupancy independence and payment',()=>{
  const e=law('synthetic').traces(0);
  assert.equal(interpret([]).reason,'incomplete');
  assert.equal(interpret([1,2,3,0].map(before=>({before,after:before}))).reason,'ambiguous');
  const x=e[0].trials.map(u=>u.before!==3?u:{...u,after:0});
  assert.equal(interpret(x).reason,'depends-on-occupancy');
  assert.equal(induce(e,null,{...limit,edges:0}).reason,'invalid-sample');
  assert.equal(induce(e,null,{...limit,tests:0}).reason,'capacity');
  assert.equal(compileProfiles([{marks:[]}],null,limit).catalog.length,0);
});
test('signatures held back from training and transported by a source-free hypothesis',()=>{
  const seed='b'.repeat(40),q=law(seed);
  const a=induce(q.traces(0),null,limit),b=induce(q.traces(1),null,limit);
  for(const phase of [0,1]){
    const t=q.traces(phase),raw=t.map(s=>s.marks.join(''));
    assert.equal(raw.length,12);
    for(const marks of q.split(phase).test){
      assert(!raw.includes(marks.join('')));
      assert.equal(retrieve(phase?b.memory:a.memory,marks).spent,q.property(marks).consume);
      assert.notEqual(retrieve(phase?a.memory:b.memory,marks).spent,q.property(marks).consume);
    }
  }
  const x=induce(q.traces(1),JSON.parse(JSON.stringify(a.memory)),limit);
  const y=induce(q.traces(0),JSON.parse(JSON.stringify(b.memory)),limit);
  assert.deepEqual(x.memory,y.memory);
  assert(x.charge.branches<=32);
  for(const c of tasks(seed)){
    const view=compileProfiles(c.tools,x.memory,limit);
    assert.deepEqual(view.catalog,c.actual.catalog);
    assert(view.charge.left.edges<limit.edges);
  }
});
test('a tie between equally short correlations is an abstention',()=>{
  const r=retrieve({input:[{mask:1,values:{0:1}},{mask:2,values:{0:0}}],
      spent:[{mask:0,values:{0:0}}]},[0,0,0,0,0]);
  assert.equal(r.reason,'undecided');
});
