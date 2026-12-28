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

const point=p=>({d:6,p});
const basic=(...sites)=>sites.map(p=>({command:point(p),relation:'responseTo'}));
const clicks=['ACTION6'];
const stage=(hash,left,opts)=>({o:picture(hash,clicks),left,...opts});

test('two points on the same frame lead to different evidence, including a zero coordinate',()=>{
  const graph=new Access({branchAccess:true});
  const a=[0,4],b=[3,0],r=[5,9];
  graph.catalogue(picture('a',clicks),basic(a,b,b));
  graph.catalogue(picture('b',clicks),basic(r));
  graph.learn(before('a',clicks),point(a),picture('a',clicks));
  graph.learn(before('a',clicks),point(b),picture('b',clicks));
  assert(!graph.request(stage('a',1)));
  const test=graph.request(stage('a',2));
  assert.deepEqual(test.p,b);assert.equal(test.d,6);
  assert.equal(test.expected,'b');assert.equal(test.proof.cost,2);
  assert.deepEqual(graph.request(stage('b',1)).p,r);
  assert(graph.repeated(picture('a',clicks),basic(a)[0]));
  assert(!graph.repeated(picture('b',clicks),basic(a)[0]));
  assert(!graph.repeated(picture('a',clicks),{...basic(a)[0],route:[a]}));
  graph.learn(before('a',clicks),point(b),picture('x',clicks));
  assert(!graph.request(stage('a',10)));
  assert(!graph.repeated(picture('a',clicks),basic(b)[0]));
});
test('mixed controls use the public menu, the actual price and the state after undo',()=>{
  const graph=new Access({branchAccess:true});
  const p=[8,1],q=[2,7];
  graph.catalogue(picture('b',clicks),basic(p,q));
  graph.catalogue(picture('a'),basic(p));
  for(const d of [1,2,3])graph.learn(before('a'),{d},picture(d===3?'b':'a',d===3?clicks:menu));
  assert.deepEqual(graph.request(board('a',3)).d,3);
  assert.deepEqual(graph.request(stage('b',1)).p,p);
  graph.learn(before('b',clicks),point(p),picture('c',clicks));
  graph.catalogue(picture('c',clicks),basic(q));
  graph.learn(before('c',clicks),point(q),picture('c',clicks));
  const r=stage('c',2,{canUndo:true});
  assert.equal(graph.request(r,null,before('b',clicks)).host,'undo');
  assert(!graph.request({...r,left:1},null,before('b',clicks)));
  assert(!graph.request(r,null,before('b',menu)));
  assert.deepEqual(graph.request(stage('b',1)).p,q);
  graph.unreliable.add('undo');
  assert(!graph.request(r,null,before('b',clicks)));
});
test('a finite unresolved point list is not the set of all pixels or a mandatory sweep',()=>{
  const base=new Access(),active=new Access({branchAccess:true});
  for(const a of [active,base])a.catalogue(picture('x',clicks),basic([9,1],[3,2],[4,7]));
  assert(!base.request(stage('x',3)));
  const single=active.request(stage('x',1));
  assert.deepEqual(single.p,[9,1]);
  assert.equal(single.proof.outstanding,3);
  active.catalogue(picture('x',clicks),basic([4,7]));
  assert.deepEqual(active.request(stage('x',1)).p,[4,7]);
  assert(!active.request(stage('x',0)));
});
