import test from 'node:test';
import assert from 'node:assert/strict';
import {separateRoles} from '../../src/gsa/factors/compare-roles.mjs';
import {chooseContact,measureContact,contactCounts,consequence,readContact} from '../../src/gsa/factors/contact-functions.mjs';
import {ReceiverInquiry,routes} from '../../src/gsa/factors/receiver-route.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const route=(first,a,b,cost=1)=>({first,predictions:{shape:a,relation:b,duplicate:a},cost,restore:cost,risk:0,strength:1});
test('a cheaper separating observation may involve a remote response, without counting repeated descriptions',()=>{
  const rows=[route(2,'blocked','credit',3),route(3,'remote','move')];
  const choice=separateRoles(rows,8);
  assert.equal(choice.choice.first,3);
  assert.equal(choice.classes,2);
  assert.deepEqual(choice.proof.predictions,['remote','move']);
  assert.equal(choice.proof.reserve,1);
  assert.ok(choice.proof.gain>0);
  assert.equal(separateRoles(rows,1).proof.gain,undefined);
  assert.equal(separateRoles([route(2,'blocked','move')],8),undefined);
  assert.equal(separateRoles([route(2,'credit','loss')],8),undefined);
  assert.equal(separateRoles([route(2,'credit','credit',3)],2),undefined);
});
test('abstain on an undecidable tie, unreadable effects or a signal of loss',()=>{
  assert.equal(separateRoles([route(1,'credit','credit'),route(2,'credit','credit')],5),undefined);
  assert.equal(separateRoles([route(1,undefined,undefined)],5),undefined);
  assert.equal(consequence({credit:.78,loss:.67}),'loss');
  assert.equal(consequence({remote:.8,advance:.9}),'remote');
  assert.equal(consequence({advance:.5}),undefined);
  assert.equal(readContact({kind:'absent',effects:1}),undefined);
  assert.equal(readContact({kind:'stays',effects:2}),'remote');
});
test('score only the result of the actual final contact, leaving approach and censored returns out',()=>{
  const c=contactCounts(),p={projected:2,changed:true,effects:{predictions:['credit','move',undefined]}};
  measureContact(p,{kind:'moves'},true,c);
  p.projected=1;
  measureContact(p,{kind:'credit'},false,c);
  measureContact(p,{kind:'absent'},true,c);
  assert.equal(c.tested,0);
  measureContact(p,{kind:'moves'},true,c);
  assert.deepEqual([c.tested,c.supported,c.refuted,c.unknown,c.missed,c.approaches],[1,1,1,1,1,1]);
});
const belief=x=>({belief:x,yes:3,no:3});
const testFor=(test,a=.94,b=.06)=>({...belief(.5),test,then:belief(a),else:belief(b)});
const rules={credit:{local:testFor('rare'),site:testFor('framed')},
  advance:{local:testFor('occupied',.1,.9),site:testFor('plain')}};
const prior={parts:testFor('socket'),site:testFor('framed'),position:testFor('inset')};
const plan=d=>({command:{d},relation:'response',utility:1});
const directions=[1,2,3,4];
function visible(x,d=5,palette=[0,1,4,6],target=6){
  const a=Array.from({length:d*7},(_,j)=>Array.from({length:d*9},(_,i)=>
    palette[+(i<d||j<d||i>=d*8||j>=d*6)]));
  for(let i=0;i<d;i++)for(let j=0;j<d;j++){
    if(!i||!j||i===d-1||j===d-1)a[3*d+j][target*d+i]=palette[3];
    if(i===j||i+j===d-1)a[3*d+j][x*d+i]=palette[2];
  }
  return scan(a);
}
test('track an actual contact across views, allow no intervention before release',()=>{
  for(const [scale,palette,target]of [[5,[0,1,4,6],6],[5,[3,8,6,4],5],[7,[1,2,5,8],7]]){
    const board=x=>visible(x,scale,palette,target);
    const c=contactCounts(),reader=new ReceiverInquiry(rules,prior,true,true,true,c);
    reader.observe(board(1),{d:4},board(2),false,false);
    reader.observe(board(2),{d:4},board(3),false,false);
    const s=board(3),v=reader.view(s);assert(v);
    const {plans}=routes(v,reader.sensor,rules,prior,directions,20);
    assert(chooseContact(v,reader.sensor,plans,reader.evidence,20,undefined,contactCounts()));
    const decide=(s,allowed)=>reader.decide(s,plan(1),directions.map(plan),20,c=>c,allowed);
    assert.equal(decide(s,false),undefined);
    for(let x=3;x<target;x++){
      const choice=decide(board(x),x===3);
      assert.equal(choice?.choice.command.d,4);
      assert.equal(choice.proof.projected,target-x);
      reader.observe(board(x),{d:4},x+1===target?undefined:board(x+1),x+1===target,false);
    }
    assert.equal(c.tested,1);
    assert.equal(c.credit,1);
    assert.equal(c.approaches,target-4);
  }
});
