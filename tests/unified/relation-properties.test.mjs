import test from 'node:test';
import assert from 'node:assert/strict';
import {query} from '../../src/gsa/knowledge/common/affinity-inquiry.mjs';
import {tracePort} from '../../src/gsa/knowledge/common/effect-properties.mjs';
import {derive} from '../../src/gsa/knowledge/common/derive-affinities.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {profile,table,firstInput,secondInput,run,meter,exhaustive} from '../../scripts/unified/relational/comparison.mjs';

const index=profile();
const id='reasoning.analogy.agreement',literal='reasoning.experiment.substitution';
const route=t=>t.report.steps.map(s=>s.by);
test('profile without prior calls, no authority, no pair expansion',()=>{
  const atlas=compileAtlas();
  assert.equal(index.size,900);assert.equal(index.enhanced,6);
  for(const rule of atlas.rules){
    const p=index.inspect(rule.id);
    assert.equal(p.output.type,rule.effect.type);
    assert.equal(p.limits.authority,'none');
    assert.deepEqual(p.inputs.map(t=>t.name),rule.inputs);
    assert(Array.isArray(p.gates));
  }
  assert.equal(query(index,{ability:'unknown'},meter()).reason,'no-profile');
  assert.equal(query(index,{ability:'world.stock.exchange'},meter()).reason,'properties-unknown');
  const entry=index.inspect(id);
  entry.output.role='other';
  assert.notEqual(index.inspect(id).output.role,'other');
  assert.throws(()=>index.candidates(tracePort).push({}));
});

test('a single consumer with two candidate ports produces one relevant reverse join',()=>{
  const context=run(index,firstInput()).report.flags;
  const use=query(index,{ability:id,context},meter());
  const need=query(index,{need:tracePort,context},meter());
  const risk=query(index,{risk:'swapped-signs',context},meter());
  assert.equal(need.offers.filter(t=>t.state==='supported').length,2);
  assert.equal(use.offers.length,2);
  assert.equal(use.offers.filter(t=>t.state==='supported').length,1);
  assert.equal(risk.offers[0].producer,id);
  assert.equal(query(index,{ability:id,context:{...context,measured:'expired'}},meter())
    .offers.find(r=>r.target.phase==='past').state,'expired');
});

test('a reversal is attributable to the frame of reference, not the input order',()=>{
  const x=firstInput(),y=secondInput();
  assert(route(run(index,x)).includes(id));
  assert(route(run(index,y)).includes(literal));
  assert.deepEqual(run(index,x,{withdraw:[id]}).report.value,[[0,1]]);
  assert.equal(run(index,y,{withdraw:[literal]}).report.value,undefined);
  assert.deepEqual(route(run(index,x,{reverse:true})),route(run(index,x)));
  assert.deepEqual(run(index,{...x,returns:x.returns.toReversed()}).report.value,[[0,1]]);
  assert.equal(run(index,x,{noLinks:true}).report.value,undefined);
  const u=table([[1,0],[0,1]],[1,0]);
  assert.deepEqual(run(index,u).report.value,[]);
  assert(run(index,u).report.examined.some(t=>t.reason==='different-invariant'));
});

test('absence, non observation, substituted role, order and expiry remain distinguishable',()=>{
  for(const [change,why]of [
    [x=>x.returns[0].source='prediction','unobserved'],
    [x=>x.returns[1].role=9,'unmatched-role'],
    [x=>x.returns[1].role=0,'ambiguous-role'],
    [x=>x.past[0].follow[0]++,'changed-intervention'],
    [x=>x.returns[0].channel++,'different-frame'],
    [x=>x.returns[1].at++,'unmatched-challenge'],
    [x=>x.returns[2].at=11,'expired-return'],
    [x=>x.returns[0].value=null,'missing-reading']
  ]){
    const x=firstInput();change(x);
    const t=run(index,x);assert.equal(t.report.reason,why);
    assert.equal(t.receipt.calls.length,0);
  }
});

test('joint selection preserves the cost of reception on both accounts',()=>{
  for(const [field,n]of [['tests',4],['edges',35],['edges',300]]){
    const m=meter();m.budget[field]=n;
    assert.equal(derive(index,firstInput(),m).value,undefined);
    assert(m.report().left.edges>=32&&m.report().left.tests>=2);
  }
  const t=meter();t.assess(27);
  assert.equal(derive(index,firstInput(),t).value,undefined);
  assert.equal(t.report().branches,27);
});

test('a difference may be observable without changing the next decision',()=>{
  const x=table([[1,1,1],[1,1,1],[1,1,1]],[0,1,1],[2,2,5]);
  const a=run(index,x),b=run(index,x,{withdraw:['mobilization.relevance.partition']});
  assert.deepEqual(a.report.value,exhaustive(x));
  assert.deepEqual(b.report.value,[[0,2]]);
  assert.notDeepEqual(route(a),route(b));
});
