import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {PairedPurpose,match} from '../../src/gsa/factors/paired-purpose.mjs';
import {proposeAll} from '../../scripts/unified/purpose-analogy.mjs';

const point=x=>({d:6,p:[x,4]});
const rows=(a,b,lit=true)=>{
  const r=Array.from({length:10},()=>Array(20).fill(0));
  r[4][a]=2;r[4][b]=lit?3:4;r[4][17]=7;
  return r;
};
test('a future role is recorded as it appeared before preparatory action and can move',()=>{
  const m=new PairedPurpose(),a=scan(rows(2,5,false)),b=scan(rows(2,5,true));
  m.observe(a,point(2),true,false);
  assert(!m.completed.length&&!m.past.length);
  m.observe(b,point(5),true,true);
  assert.equal(m.completed.length,1);
  assert.equal(new Map(m.completed[0].next.role).get('color'),4);
  const t=m.prepare(scan(rows(7,10,false)),[point(17),point(7),point(10)]);
  const r=m.rank(t,{purpose:true,following:true});
  assert.equal(r.best,1);
  assert.deepEqual(r.choices[1].predicted,[point(10)]);
});
test('breaks and silence do not create examples of successful pairs',()=>{
  const m=new PairedPurpose(),s=scan(rows(2,5));
  m.observe(s,point(2),true,false);m.cut();
  m.observe(s,point(5),true,true);
  assert.equal(m.completed.length,0);
  m.observe(s,point(5),false,false);
  m.observe(s,point(2),true,true);
  assert.equal(m.past.length,0);
  m.observe(s,point(2),true,false);
  m.observe(s,point(5),true,false);
  m.cut();m.observe(s,point(2),true,true);
  assert.equal(m.past.length,1);
  assert.equal(m.completed.length,0);
  assert.throws(()=>new PairedPurpose({depth:-1}));
});
test('same operation and repeated operand are different constraints',()=>{
  const lesson={same:true,channel:'point',role:[['a',1]],relation:[]};
  const t={same:false,channel:'point',role:{a:1},relation:{}};
  assert.deepEqual(match(lesson,[t,{...t,same:true,channel:2}]).best,[]);
});
test('altering the actual operation and the entire future cannot influence an earlier forecast',()=>{
  const events=[2,5,17,2].map((x,i)=>({view:rows(2,5),action:6,point:{x,y:4},changed:true,credit:i===1}));
  const forecast=()=>proposeAll([{i:2,menus:{learned:[point(2),point(5),point(17)]}}],events,{});
  const first=forecast();
  events[2].action=5;events[2].credit=true;events[2].changed=false;events[2].point=undefined;
  events[3].view=[];events[3].action='undo';
  assert.deepEqual(forecast(),first);
});
