import {test} from 'node:test';
import assert from 'node:assert/strict';
import {development,machine} from '../../scripts/unified/indicator-world.mjs';
import {draw,cases,world} from '../../scripts/unified/order-world.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {publish,recognize} from '../../src/gsa/knowledge/common/recognize.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {openings} from '../../scripts/unified/public-structures.mjs';

const scene=draw('demo')[0];
const exchange=world(scene,cases(scene)[0]).show();
const contact=machine(development()[0]).show();
function visible({frame,menu}){
  const reading=recognize(frame,menu,measure(initialEffort()));
  return publish(reading);
}
test('observed inputs expose sites and all directions without a dispatch order',()=>{
  const [x]=visible(exchange);
  assert.equal(x.relation,'exchange');
  assert.equal(new Set(x.targets.map(v=>v.sense)).size,2);
  assert.deepEqual(x.bindings,[]);
  assert(!x.held);
  assert(!JSON.stringify(x).includes('solution'));
  for(const target of x.targets){
    assert.deepEqual(Object.keys(target).sort(),['contents','sense']);
    assert.deepEqual(target.contents.toSorted(),x.types.toSorted());
  }
  assert.deepEqual(visible({...exchange,menu:[5]}),[]);
});
test('incidence exposes several choices, no trajectory',()=>{
  const [r]=visible(contact);
  assert.equal(r.relation,'contact');
  assert.equal(r.open.length,2);
  assert.equal(r.accepted,0);
  assert.deepEqual(r.visited,[r.at]);
  assert.deepEqual(packet([{...r,open:r.open.toReversed(),links:r.links.map(a=>a.toReversed())},r]),[r]);
  assert.throws(()=>r.open.pop());
});
test('no channel for preference, action, priority, trial id or extra label',()=>{
  const [x]=visible(exchange);
  for(const k of ['source','name','vote','command','utility','preferred','first','index','program','game','slot']){
    assert.throws(()=>packet([{...x,[k]:0}]));
    assert.throws(()=>packet([{...x,targets:x.targets.map(t=>({...t,[k]:0}))}]));
  }
  const [r]=visible(contact);
  assert.throws(()=>packet([{...r,open:[r.places.length]}]));
  assert.throws(()=>packet([{...r,links:r.links.map(a=>a.map(to=>({to,priority:1})))}]));
});
test('direct, atlas, permuted and duplicated measurements agree at the two public openings',()=>{
  for(const input of [contact,exchange]){
    const a=openings(input.frame,input.menu);
    assert.equal(a.facts.length,1);
    assert.equal(a.payment.cuts,0);
  }
});
test('pattern readings forbid supplied rank and cannot single out an address by duplication',()=>{
  const x={relation:'match',places:[[0,1],[1,1],[2,1]],values:[0,1,0],
    alternatives:[[0,1,1],[1,1,0]],scopes:['global','contact']};
  assert.deepEqual(packet([x]),packet([x,x,{...x,alternatives:x.alternatives.toReversed()}]));
  assert.throws(()=>packet([{...x,margin:1}]));
  assert.throws(()=>packet([{...x,alternatives:[[5,6]]}]));
});
