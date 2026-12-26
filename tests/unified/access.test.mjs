import test from 'node:test';
import assert from 'node:assert/strict';
import {Access} from '../../src/gsa/factors/access.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const menu=['ACTION1','ACTION2','ACTION3'];
const before=(hash,keys=menu)=>({hash,menu:keys.join(','),status:'OPEN',ref:'seen/'+hash});
const picture=(hash,keys=menu)=>({frame_hash:hash,available_action_refs:keys,state:'OPEN',observation_ref:'now/'+hash});
const board=(hash,left,extra={})=>({o:picture(hash),left,...extra});
function branch(options){
  const a=new Access(options);
  for(const [x,d,y] of [['a',1,'a'],['a',2,'b'],['a',3,'a'],['b',1,'c'],['b',2,'a'],['b',3,'a'],['c',1,'a']])
    a.learn(before(x),{d},picture(y));
  return a;
}

test('a familiar position can give access to an untested cause two effects later',()=>{
  const a=branch();
  assert.equal(a.request(board('a',2)),undefined);
  const q=a.request(board('a',3));
  assert.equal(q.d,2);
  assert.equal(q.expected,'b');
  assert.deepEqual(q.proof.actions,[2,1]);
  assert.deepEqual(q.proof.alternatives,[2,3]);
  assert.equal(q.proof.cost,3);
  assert.equal(a.request(board('b',2)).d,1);
  assert.equal(a.request(board('c',1)).d,2);
  assert(!branch({noLinkedAccess:true}).request(board('a',15)));
});
test('contradictory transitions and changes of menu invalidate replay',()=>{
  const a=branch();
  a.learn(before('a'),{d:2},picture('d'));
  assert(!a.request(board('a',10)));
  a.learn(before('a'),{d:2},picture('b'));
  assert(!a.request(board('a',10)));
  const q=a.request({o:picture('a',['ACTION3']),left:2});
  assert.equal(q.d,3);
  assert.equal(q.expected,undefined);
});
test('undo, reset and a direct experiment consume their actual costs',()=>{
  const a=branch(),b=board('d',6,{canUndo:true,canReset:true});
  for(const d of [1,2,3])a.learn(before('d'),{d},picture('d'));
  assert.equal(a.request(b,before('a'),before('c')).host,'undo');
  a.unreliable.add('undo');
  const q=a.request(b,before('a'),before('c'));
  assert.equal(q.host,'reset');
  assert.equal(q.proof.cost,4);
  assert(!a.request({...b,left:3},before('a'),before('c')));
  a.unreliable.add('reset');
  assert(!a.request(b,before('a'),before('c')));
});
test('an unaffordable first survey may abstain without declaring the graph solved',()=>{
  const a=new Access();
  for(const d of [1,2,3])a.learn(before('a'),{d},picture('x'+d));
  assert(!a.request(board('a',8)));
  const p=a.request(board('a',9));
  assert.equal(p.proof.outstanding,9);
  assert.equal(p.proof.cost,2);
  const model=configuration('factoredfrontier');
  for(const [suffix,field] of Object.entries({access:'access',accessbudget:'noAccessBudget',
    linkedaccess:'noLinkedAccess',accesscontrol:'noAccessControl'}))
    assert.deepEqual(configuration('factoredfrontierwithout'+suffix),{...model,[field]:!model[field]});
});
