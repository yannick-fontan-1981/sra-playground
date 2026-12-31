import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildLineage} from '../../src/gsa/knowledge/common/lineage.mjs';
import {records,requestType,methodType} from '../../src/gsa/knowledge/common/possibility-family.mjs';

const need={effect:requestType,roles:['capacity','obligation','horizon','observation'],values:{
  claim:{open:true,contested:true},time:{available:true},resource:{bounded:true,exposed:true},
  trial:{repeatable:true,unfinished:false,priced:true}
}};
test('the same effect can be found through two parents, without duplicating an occurrence',()=>{
  const xs=records();
  const t=xs.at(-1).evidence[0];
  xs[0].evidence=[t];xs[1].evidence=[t];
  const index=buildLineage(xs);
  const leaf=index.inspect(xs.at(-1));
  assert.equal(leaf.depth,2);
  assert.equal(leaf.parents,3);
  assert.equal(leaf.groups,3);
  assert.equal(index.inspect(xs[0]).dependents.length,1);
  const got=index.request(need);
  assert(got.offers.some(t=>t.effect===methodType));
  assert.deepEqual(got.offers,index.request(need,{flat:true}).offers);
  assert.deepEqual(got.offers,buildLineage(records({rename:true})).request(need).offers);
  assert(!got.offers.some(t=>Object.hasOwn(t,'key')));
});
test('false, unknown and disconnected are distinct and local',()=>{
  const open=structuredClone(need);
  delete open.values.trial.priced;
  const index=buildLineage(records());
  assert.equal(index.request(open).misses[0].status,'unknown');
  open.values.trial.priced=false;
  assert.equal(index.request(open).misses[0].status,'false');
  const sibling=buildLineage(records({detached:true}));
  assert(!sibling.request(need).offers.some(t=>t.effect===methodType));
  assert(sibling.request({...need,effect:methodType}).offers.some(t=>t.effect===methodType));
  assert.equal(index.request(need,{limit:1}).reason,'candidate-capacity');
});
test('incomplete projections, impossible conjunctions and circular derivations fail closed',()=>{
  for(const cut of [
    xs=>xs[2].links[0].revision++,
    xs=>{xs[2].links[0].key='unknown'},
    xs=>{delete xs[2].links[0].roles.time},
    xs=>xs[3].conditions.necessary.shift(),
    xs=>xs[3].invariants.pop(),
    xs=>xs[2].conditions.necessary.push(['time','available',false]),
    xs=>xs[1].links.push({kind:'derived',key:methodType,revision:1,roles:{}}),
    xs=>xs.push(xs.at(-1))
  ]){
    const data=records();cut(data);
    assert.throws(()=>buildLineage(data));
  }
});
test('a suspended parent affects only its strict descendants and can be restored',()=>{
  const xs=records(),original=buildLineage(xs);
  xs[1].status='suspended';
  const current=buildLineage(xs);
  assert.equal(original.request(need).offers.length,3);
  assert.equal(current.request(need).offers.length,1);
  assert.equal(current.request(need).offers[0].effect,requestType);
  assert.equal(original.request(need).offers.length,3);
});
