import assert from 'node:assert/strict';
import test from 'node:test';
import {describeGraph,inventory,register,output,routes} from '../../scripts/unified/transmission/growth-inventory.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const m=(id,parents=[],abstract=true)=>({id,parents,abstract});
test('a diamond contributes one leaf and retains shortest and longest paths',()=>{
  const {rows,edges,redundant}=describeGraph([m('r'),m('a',['r']),m('b',['r']),m('c',['b']),
    m('x',['a','c'],false)]);
  assert.equal(rows[0].members,1);
  assert.equal(rows[0].descendants,4);
  assert.equal(rows.at(-1).shortest,2);assert.equal(rows.at(-1).longest,3);
  assert.equal(edges,5);assert.equal(redundant,0);
  assert.equal(describeGraph([m('r'),m('s',['r']),m('t',['r','s'],false)]).redundant,1);
});
test('duplicates, broken projections, multiple roots and strict cycles are rejected',()=>{
  for(const z of [[m('r'),m('r')],[m('r'),m('x',['r','r'])],[m('x',['s'])],[m('x'),m('y')],
    [m('r'),m('s',['r'],false),m('x',['s'])],[m('a',['b']),m('b',['a'])]])
    assert.throws(()=>describeGraph(z));
});
test('the same extraction matches both historical inventories without manufacturing live uses',()=>{
  const {a,b,observed,changes}=read(output),atlas=inventory(read('docs/unified/evidence/U836b-affinities.json.gz'));
  assert.deepEqual(a.catalog,b.catalog);
  assert.deepEqual(a.catalog.shape,atlas.shape);assert.equal(atlas.shape.root,'archetype');
  assert.equal(atlas.shape.vertices,994);assert.equal(atlas.shape.edges,1061);
  assert.equal(atlas.shape.rows.filter(t=>t.abstract&&!t.members).length,2);
  assert.deepEqual(a.catalog.supply,routes(atlas));
  assert.deepEqual(a.cohort.results,b.cohort.results);
  assert.equal(new Set(a.cohort.results.map(r=>r.id)).size,40);
  assert.equal(changes.length,7);assert.equal(observed.length,4);
  assert(a.catalog.contracts.every(t=>t.sameLineage&&t.links===null));
  assert.deepEqual(a.declared.cards,register().cards);
  assert.equal(a.declared.contractFileInStudent,false);
  assert.equal(a.cases.observed.seen,18);
  assert.equal(a.cases.readings.length,19);
  const joint=a.cases.readings.find(t=>t.local);
  assert.equal(joint.providers.length,0);
  assert.deepEqual(joint.bundles,[['reasoning.factor.join','reasoning.constraints.inject']]);
  assert.equal(joint.answer.found,23);
  assert.equal(a.limits.freeAccess,null);
});