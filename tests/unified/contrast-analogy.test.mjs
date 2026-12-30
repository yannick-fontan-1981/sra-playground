import test from 'node:test';
import assert from 'node:assert/strict';
import {facts,ordinal,example,distinctExamples,analogy} from '../../src/gsa/factors/contrast-analogy.mjs';
import {inspect,select,training,main} from '../../scripts/unified/inspect-readings.mjs';

test('symbols by themselves carry no preferred orientation',()=>{
  assert.deepEqual(ordinal(facts('red'),facts('blue')),{});
  assert.deepEqual(ordinal(facts(null),facts(true)),{});
  assert.deepEqual(facts({a:4,b:2}),facts({y:2,z:4}));
  assert.throws(()=>facts(undefined));
  assert.throws(()=>facts(2,'source'));
});
test('readings that tie in quantity can differ in structure',()=>{
  const a=[1,1,0,0],b=[1,0,1,0];
  assert.deepEqual(ordinal(facts(a,'quantity'),facts(b,'quantity')),{});
  assert.equal(ordinal(facts(a,'structure'),facts(b,'structure')).changes,-1);
  assert.equal(ordinal(facts(3),facts(-4)).distance,-1);
});
test('a change of units cannot reverse an established sign',()=>{
  const x=example([[facts(2),facts(1)],[facts(3),facts(4)]],[1,-1]);
  assert.equal(analogy([x],facts(14),facts(10)).choice,1);
  assert.equal(analogy([x],facts(10),facts(14)).choice,-1);
  assert.equal(analogy([x],facts(10),facts(10)).choice,0);
  assert.deepEqual(example([[facts(1),facts(2)],[facts(3),facts(2)]],[1,1]),{});
  assert.throws(()=>example([],[]));
  assert.throws(()=>example([[facts(1),facts(2)]],[0]));
});
test('a repeated witness cannot outvote an opposed label on identical evidence',()=>{
  const a={key:'x',sign:1,vector:{x:1}},b={...a,sign:-1,vector:{x:-1}};
  assert.deepEqual(distinctExamples([a,a,a,b,a]),{groups:1,contradictions:1,samples:[]});
  assert.equal(distinctExamples([a,a]).samples.length,1);
  assert.equal(analogy([a.vector,b.vector],{x:12},{x:8}).choice,0);
});
test('unknown factors and unsupported measurements force abstention',()=>{
  assert.equal(analogy([{x:1}],{z:1},{z:2}).choice,0);
  assert.equal(analogy([{}],{x:1},{x:2}).choice,0);
  assert.equal(analogy([],{x:1},{x:2}).choice,0);
});
const mat=(x,y,e=2)=>[x,y,2,0].map(t=>({actual:t,expected:e,value:Number(t===e)}));
const order=[0,1,2,3];
test('criterion, trace, label and identity are unavailable to the selector',()=>{
  const d=[mat(1,0),mat(3,0)];
  const bare=training(d,order);
  const decorated=d.map(r=>r.map(t=>({...t,expected:'private',trace:{name:'cue'},label:'criterion'})));
  assert.deepEqual(training(decorated,order),bare);
  const swapped=training(d,[1,0,3,2]);
  assert.deepEqual(swapped,bare);
  assert.equal(training(d,[1,0,2,3]).sign,-bare.sign);
});
test('neither scale, reversal nor another edge reintroduces a held-out measurement',()=>{
  const a=training([mat(0,1),mat(0,3)],order);
  const b=training([mat(0,4),mat(0,6)],order);
  const c=training([mat(0,7),mat(0,8)],order);
  const item={axis:1,edges:[{training:a},{training:b}]};
  const other={axis:2,edges:[{training:b},{training:a},{training:c}]};
  const donors=select([item,other,{axis:1,edges:[{training:{...c,sign:-c.sign}}]}],item,'both');
  assert.deepEqual(donors.counts,{groups:1,excluded:2,contradictions:0,usable:1});
});
test('the examiner distinguishes a new criterion from a different material result',()=>{
  assert.equal(inspect(mat(1,0),order).status,'material');
  const d=mat(0,0);
  assert.equal(inspect(d,order).status,'identical');
  d[0].trace=[1];
  assert.equal(inspect(d,order).status,'trace');
  d[1].expected=3;
  assert.equal(inspect(d,order).status,'criterion');
});
test('all interventions are examined under reversal, with no output files needed',()=>{
  const r=main();
  assert.equal(r.all.programs,1400);
  assert.equal(r.all.checks,r.all.masked*8);
  assert.equal(r.all.tests,r.all.checks/2);
  assert.equal(Object.keys(r.perAxis).length,14);
  assert.equal(r.all.material+r.all.criterion+r.all.trace+r.all.identical,r.all.checks);
  for(const k of ['local','other']){
    const m=r.all[k].both;
    assert.equal(m.correct+m.wrong+m.abstain,r.all.tests);
    assert.equal(r.all.matched[k].abstain,0);
  }
});
