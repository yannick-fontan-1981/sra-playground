import test from 'node:test';
import {decompose} from '../../src/gsa/factors/glyph-parts.mjs';
import {GlyphDynamics} from '../../src/gsa/factors/glyph-dynamics.mjs';
import assert from 'node:assert/strict';
import {Exchanges,OrderMemory,altered,difference,agrees,alternatives,exchange} from '../../src/gsa/factors/glyph-order.mjs';

const event=(args,changes,{context='same',symbol='drawn',acted=true}={})=>
  ({symbol,context,args,effect:{acted,changes}});
const directed=(a,b,c=1)=>event([a,b],[[a,-c],[b,c]]);
const simultaneous=(a,b)=>event([a,b],[[a,-1],[b,-1],[11,4]]);

test('a drawing can bind effects to positions, with no fixed addresses or magnitude',()=>{
  const model=new Exchanges(),source=directed(30,3,5);
  assert.equal(model.describe(source,[3,30]).forecast,undefined);
  const result=model.observe(source,directed(3,30,5),1);
  assert.deepEqual(result.matches,['roles']);
  assert.equal(model.describe(source,[3,30]).forecast,undefined);
  const other=directed(91,22,14),variant=model.describe(other,[22,91]);
  assert.deepEqual(variant.support,[1]);
  assert.deepEqual(variant.forecast,{acted:true,changes:[[22,-14],[91,14]]});
  assert(model.observe(other,directed(22,91,14),2).verified);
  assert.equal(model.observe(other,directed(22,91,14),3).changed,false);
  assert.equal(model.describe({...source,symbol:'other'},[3,30]).forecast,undefined);
});

test('indistinguishable effects allow joint forecasts but do not decide a unique mechanism',()=>{
  const model=new Exchanges();
  const trial=model.observe(simultaneous(4,5),simultaneous(5,4),1);
  assert.deepEqual(trial.matches,['same','roles']);
  assert.deepEqual(model.describe(simultaneous(6,1),[1,6]).forecast,
    {acted:true,changes:[[1,-1],[6,-1],[11,4]]});
  assert.equal(model.describe(directed(9,7),[7,9]).forecast,undefined);
  const base=event([0,2],[[0,5]]),other=event([2,0],[[0,5]]);
  assert.deepEqual(model.observe(base,other,2).matches,['same']);
  assert.equal(model.describe(base,[2,0]).forecast,undefined);
  assert.deepEqual(model.describe(directed(9,7),[7,9]).forecast.changes,[[7,1],[9,-1]]);
});

test('rejection, missing feedback and a neutral but accepted change are different',()=>{
  const x=new Exchanges(),a=event([0,1],[]),b=event([1,0],[],{acted:false});
  assert.equal(x.observe(a,{...b,effect:undefined},7),undefined);
  assert.equal(x.observe(a,{...b,context:'later'},7),undefined);
  assert.equal(x.observe(a,{...b,symbol:'new'},7),undefined);
  assert.equal(x.observe(a,{...b,effect:{acted:false,changes:[[5,1]]}},7),undefined);
  assert.deepEqual(x.observe(a,b,8).matches,['blocked']);
  const next=event([2,3],[]);
  assert.deepEqual(x.describe(next,[3,2]).forecast,{acted:false,changes:[]});
  assert(x.observe(next,event([3,2],[]),9).conflict);
  assert.equal(x.describe(directed(7,6),[6,7]).forecast,undefined);
  assert.equal(x.describe(next,[3,2]).forecast,undefined);
});

test('test a single transposition in a longer word, isolate unrelated positions and avoid aliases',()=>{
  const x=new Exchanges(),a=event([1,3,4],[[1,7],[3,2],[1,-5],[4,-1]]);
  const b=event([4,3,1],[[3,2],[4,2],[1,-1]]);
  assert.deepEqual(x.observe(a,b,1).matches,['roles']);
  const n=event([10,5,6],[[10,1],[6,2]]);
  assert.deepEqual(x.describe(n,[6,5,10]).forecast.changes,[[6,1],[10,2]]);
  assert.equal(x.describe(n,[5,10,6]).forecast,undefined);
  assert.equal(x.describe(n,[6,10,5]),undefined);
  assert.equal(alternatives([1,2,1],[2,1,1],a.effect),undefined);
  assert.equal(exchange([1,1],[1,1]),undefined);
  assert.equal(exchange([1,2],[3,2]),undefined);
});

test('one contradictory observation suspends the contested rule, even on the same pair',()=>{
  const model=new Exchanges();
  model.observe(directed(1,3),directed(3,1),1);
  model.observe(directed(3,4),directed(4,3),2);
  const conflict=model.observe(directed(1,3),event([3,1],[[3,2]]),3);
  assert.equal(conflict.verified,false);
  assert(conflict.conflict);
  for(const [a,b]of [[1,3],[3,4],[5,7]])assert.equal(model.describe(directed(a,b),[b,a]).forecast,undefined);
});

test('an exchange prediction needs a new local demonstration and is revoked on a disagreement',()=>{
  const memory=new OrderMemory();
  memory.observe(directed(7,8),{step:1});
  assert(memory.observe(directed(8,7),{step:2}).contrasts.length);
  const next=directed(0,1,12);
  memory.boundary();
  assert.equal(memory.suggest('drawn',[8,7]),undefined);
  assert.equal(memory.suggest('drawn',[1,0]),undefined);
  memory.observe(next,{step:3});
  const q=memory.suggest('drawn',[1,0]);
  assert.equal(agrees(q,altered([1,0],[-12,12])),true);
  assert.equal(agrees(q,altered([1,0],[12,-12])),false);
  assert.equal(agrees(q,undefined),undefined);
  assert.deepEqual(q.sources[0].support,[[{step:1},{step:2}]]);
  assert(memory.observe(event([1,0],[[0,-12],[1,12]]),4).contrasts[0].conflict);
  memory.observe(directed(3,5),5);
  assert.equal(memory.suggest('drawn',[5,3]),undefined);
});
test('local product changes transfer without confusing credits, slot counts or other inventories',()=>{
  const memory=new OrderMemory();
  const make=(a,b,c)=>({symbol:'joint',context:'common',args:[a,b],
    effect:difference([a,b],[[c,2],[a,0],[b,1]],[[a,0],[b,1],[c,3]])});
  memory.observe(make(1,4,6),1);
  memory.observe(make(4,1,6),2);
  memory.boundary();
  memory.observe(make(2,5,9),3);
  const q=memory.suggest('joint',[5,2]);
  assert.equal(agrees(q,make(5,2,9).effect),true);
  assert.equal(agrees(q,make(5,2,6).effect),false);
  assert.equal(difference([1,4],[[3,1]],[[4,1]]),undefined);
  assert.equal(memory.suggest('another',[5,2]),undefined);
  memory.observe(make(2,5,0),4);
  assert.equal(memory.suggest('joint',[5,2]),undefined);
});

function course(argumentOrder){
  const sample=new GlyphDynamics({argumentOrder});
  function mark(a,b){
    const points=[[0,0,a],[1,0,a],[1,1,a],[2,1,b],[1,2,b],[2,2,b]];
    return {points,roles:[a,b],form:decompose(points).shape};
  }
  function observe(list){
    const signs=list.map(([a,b])=>mark(a,b));
    const events=signs.map((t,i)=>({index:i,form:t.form,roles:t.roles,kept:true,effect:list[i][2]}));
    return sample.observe({choices:[[signs]],stock:[]},0,undefined,events);
  }
  const read=(a,b)=>sample.forecast(mark(a,b));
  return {observe,read,sample,mark};
}
test('the same drawing can protect fixed quantities instead of following input positions',()=>{
  for(const enabled of [false,true]){
    const c=course(enabled);
    const first=c.observe([[2,5,[-4,4]],[5,2,[4,-4]]]);
    assert(first.conflicts.includes('relation'));
    c.observe([[0,1,[-9,9]]]);
    const q=c.read(1,0);
    if(!enabled){assert.equal(q,undefined);continue}
    assert.deepEqual(q.effect,[9,-9]);
    assert.equal(q.kept,true);
    assert(q.causes.every(t=>t.name==='exchange'));
    const confirmed=c.observe([[1,0,[9,-9]]]);
    assert(confirmed.order.checked[0].agrees);
    assert.deepEqual(c.read(1,0).effect,[9,-9]);
    assert(c.read(1,0).causes.every(t=>t.name==='local'));
    c.observe([[6,7,[7,-7]]]);
    assert.deepEqual(c.read(7,6).effect,[-7,7]);
    const denied=c.observe([[7,6,[7,-7]]]);
    assert.equal(denied.order.checked[0].agrees,false);
    c.observe([[15,16,[3,-3]]]);
    assert.equal(c.read(16,15),undefined);
  }
});
test('two opposite pulses cannot justify their own forecast in the same observation',()=>{
  const c=course(true);
  c.observe([[0,1,[8,-8]]]);
  const z=c.observe([[2,3,[8,-8]],[3,2,[8,-8]],[1,0,[8,-8]]]);
  assert.deepEqual(z.order.checked,[]);
  assert.equal(z.order.contrasts.length,1);
  assert.deepEqual(z.order.contrasts[0].matches,['roles']);
});
