import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {ArgumentMemory,inverse,votes} from '../../src/gsa/factors/argument-memory.mjs';
import {propose} from '../../scripts/unified/bind-arguments.mjs';

const point=(x,y=3)=>({d:6,p:[x,y]});
function world(){
  const rows=Array.from({length:9},()=>Array(16).fill(0));
  for(let i=1;i<15;i+=2){rows[3][i]=1;rows[6][i]=2}
  return scan(rows);
}
test('identical feature partitions and repeated descriptors cannot amplify a vote',()=>{
  const lessons=[{features:{ink:'a',form:'q',area:'small'},amount:1}];
  const terms=[{ink:'a',area:'small'},{ink:'a',area:'wide'},{ink:'b',area:'wide'}];
  const repeated=terms.map(t=>({...t,form:t.ink==='a'?'q':'r'}));
  assert.deepEqual(votes(terms,lessons),votes(repeated,lessons));
  assert.deepEqual([...votes(repeated,lessons)],[.75,.25,0]);
});
test('a relative displacement has an inverse and an edge cannot be crossed by clamping',()=>{
  const s=world(),input=new Map(),before=[{c:point(3),delta:[2,0]}];
  const options=inverse(s,input,before,point(8),[point(6)]);
  assert.equal(input.size,0);
  assert(options.get('4,3').forms.has('backward'));
  assert(options.get('10,3').forms.has('forward'));
  assert(!inverse(s,input,before,point(14),[point(1)]).has('0,3'));
});
test('future controls never reach the blind operand generator and a restoration interrupts the adjacent example',()=>{
  const m=new ArgumentMemory(4),s=world(),menu=[1,2,3,4,5,6];
  m.observe(s,point(1),true,false);
  m.observe(s,point(3),true,false);
  assert(m.records[0].following);
  m.observe(s,{d:'undo'},false,false);
  m.observe(s,point(7),true,false);
  assert(!m.records[1].following);assert(!m.records[2].delta);
  const a=propose(s,menu,m,[point(9),point(11)],8),b=propose(s,menu,m,[point(5)],8);
  assert.deepEqual(a.menus.learned,b.menus.learned);assert.deepEqual(a.menus.geometry,b.menus.geometry);
  for(const item of Object.values(a.menus)){
    assert.equal(item.length,8);assert.deepEqual(item.slice(0,5).map(t=>t.d),menu.slice(0,5));
    assert.equal(new Set(item.slice(5).map(t=>key(t.p))).size,3);
  }
  assert.throws(()=>m.offer(s,menu,[],{limit:1}));
  m.observe(s,point(7),false,true);assert.equal(m.prior,undefined);
  m.observe(s,point(9),false,false);assert.equal(m.records.length,4);
});
