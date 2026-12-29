import test from 'node:test';
import assert from 'node:assert/strict';
import {relation} from '../../src/gsa/factors/cardinality.mjs';
import {predict,Network} from '../../src/gsa/factors/network.mjs';
import {
  sharedForecast,testIndependence,silentConsumers,preparationRoles,implementations,restoreBy,
  reviseJoint,verifyConsumers,consumerCounts
} from '../../src/gsa/factors/consumer-relations.mjs';

const row=(bit,result)=>({tuple:[bit],result});
function circuit(invert){
  const parents=[[0],[1],[1],[2]];
  const options=parents.map(t=>t.slice());
  const models=[relation(1,[]),relation(1,[row(0,+invert),row(1,+!invert)])];
  return {models,g:{inputs:[0],gates:[{i:1},{i:2}],incoming:[[0],[1],[2],[3]]},
    cable:{parents,options,ambiguous:0},observed:[0,0,+invert],current:0,reuse:[],conflicts:[]};
}
test('W081 M · the same latent event reaches two distant ports, directly and by a possible inversion',()=>{
  for(const invert of [true,false]){
    const m=circuit(invert),p=predict(m,1),c=consumerCounts();
    assert.equal(p.joint,.25);
    const q=sharedForecast(m,p);
    assert.deepEqual(q.marginals,[.5,.5]);
    assert.equal(q.joint,invert?0:.5);
    assert.equal(sharedForecast(m,p,1),undefined);
    reviseJoint(m,[p],c);
    assert.equal(p.joint,q.joint);
    assert.equal(c.changed,1);
    assert.equal(c.contrary,+invert);
    assert.equal(p.impossible,false);
    assert.deepEqual(p.supported,[false,false]);
    m.cable.ambiguous=1;
    assert.equal(sharedForecast(m,p),undefined);
  }
});
test('W081 P · independently attainable pairs require witnesses and exclusions require exhaustive controls',()=>{
  const reach=(f,full)=>testIndependence([0,1,2,3],f,full)[0].states.map(t=>t.status[0]).join('');
  assert.equal(reach(i=>[i&1,i>>1],true),'rrrr');
  assert.equal(reach(i=>[i&1,i&1],true),'reer');
  assert.equal(reach(i=>[i&1,i&1],false),'ruur');
  assert.equal(reach(i=>[i&1,i===3?null:i&1],true),'reur');
});
test('W082 M · a silent preparation for one recipient can be visible to another',()=>{
  assert.deepEqual(silentConsumers([0,0,1,null],[0,1,1,null],[0,1,1,1],[1,0,null,0]),[0]);
  assert.deepEqual(silentConsumers([0],[0],[0],[0]),[]);
});
test('W082 P · distinguish preparation order from omission and an unreachable measurement window',()=>{
  const transform=(s,k)=>k==='a'?s|1:k==='b'?s|2:s&1?s|4:s;
  const read=s=>[+(s===3||s===7),+!!(s&4)];
  const compare=(order,done)=>preparationRoles(0,order,transform,read,done);
  assert.equal(compare(['a','b'])[0].order,'flexible');
  assert.equal(compare(['a','b'])[0].removal,'lost');
  assert.equal(compare(['a','c'])[0].order,'sensitive');
  assert.equal(compare(['a','c'],s=>s===0).length,0);
  const finite=preparationRoles(0,['a','c'],(s,k)=>s===0&&k==='c'?null:transform(s,k),read);
  assert.equal(finite[0].order,'unknown');
  assert.equal(finite[0].removal,'unknown');
});
const states=[0,1,2,3],read=s=>[+(s===0||s===3),s&1];
test('W083 M · two different equalities are legal realizations, but only one satisfies both recipients',()=>{
  assert.deepEqual(implementations(states,0,read),[{k:0,rows:[0,3],compatible:[3]}]);
  assert.deepEqual(implementations(states,0,s=>s===3?[1,null]:read(s))[0].compatible,[]);
});
test('W083 P · leave a predicate briefly and restore a different implementation at the deadline',()=>{
  const near=s=>[s^1,s^2];
  assert.deepEqual(restoreBy(0,[3],near,read,2),{path:[1,3],temporary:[0]});
  assert.deepEqual(restoreBy(0,[3],s=>near(s).reverse(),read,2),{path:[2,3],temporary:[0]});
  assert.equal(restoreBy(0,[3],near,read,1),undefined);
  assert.equal(restoreBy(0,[3],near,read,3,[0]),undefined);
  const c=consumerCounts();
  const proof=verifyConsumers(states.map(state=>({state,outputs:read(state),supported:[true,true],
    invariant:[true,true]})),0,2,2,[{factor:0},{factor:1}],c,new Set([0]));
  assert.equal(c.temporary,1);
  assert.equal(proof.alternatives,1);
});
test('Network plans use the joint forecasts and keep a contrast with the independent control',()=>{
  const model=circuit(true),counts=consumerCounts();
  const net=new Network(model.g,new Map(),{consumerTests:true,consumerCounts:counts});
  net.model=model;
  net.visited.add(0);
  const plan=net.plan(1);
  assert.equal(plan.proof.consumers.pairs[0].settings[1],'unknown');
  assert.equal(counts.contrary,2);
  assert.equal(counts.compared,1);
  assert.equal(counts.redirected,0);
});
