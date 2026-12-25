import test from 'node:test';
import assert from 'node:assert/strict';
import {beside,drift,key,start,acquire,tile,registration} from '../../src/gsa/drift-mechanics.mjs';
import {discovery,projected,compareStencil} from '../../src/gsa/gravitating-passage.mjs';
import {explore,ordinary} from '../../src/gsa/drift-search.mjs';
import {scaffold} from '../../src/gsa/drift-scaffold.mjs';

function chamber(lines){
  const w=lines[0].length,at=lines.join('').indexOf('@'),x=at%w;
  const terrain=new Map([...lines.join('')].map((c,i)=>[i-at+x,c==='@'?'.':c]));
  return start({w,first:{x,terrain,gravity:-1}});
}
test('Sides do not wrap even at negative coordinates',()=>{
  assert.equal(beside({w:5},-1,1),null);
  assert.equal(beside({w:5},-5,-1),null);
  assert.equal(beside({w:5},-4,-1),-5);
});
test('The hazard test predicts contact before stepping into a new window',()=>{
  const m=chamber(['#!#','#.#','#G#','#G#','#@#']);
  const a=discovery(m,20);
  const step=drift(m,m.s,a.ops[0]),last=drift(m,step.s,a.ops[1]);
  assert.equal(step.s.p,-2);
  assert.equal(step.support,-5);
  assert.equal(last.lost,true);
  assert.equal(discovery(m,4),undefined);
  assert.equal(m.s.p,1);
});
test('Changing gravity consumes a remote actuator and the new support depends on direction',()=>{
  const m=chamber(['####','#@R#','#..#','####']);
  const e=drift(m,m.s,{q:2});
  assert.deepEqual([e.s.p,e.s.g,e.support],[5,1,9]);
  assert.equal(tile(m,e.s,2),'.');
  assert.equal(tile(m,m.s,2),'R');
  m.motion={before:m.s};
  assert.equal(drift(m,e.s,{retract:true}).s,m.s);
});
test('An open socket can be made into a brake before launching',()=>{
  const m=chamber(['##!#','##o#','##.#','#@.#','####']);
  assert.equal(drift(m,m.s,{dx:1}).lost,true);
  const t=[...ordinary(m,m.s,[])].find(a=>a.ops.length===2);
  assert.equal(t.z.s.p,-2);
  assert.equal(t.z.support,-6);
  assert.equal(tile(m,t.z.s,-6),'O');
});
test('Repeated opening into virgin space manufactures the next brake, subject to obstruction',()=>{
  const m=chamber(['#...#','#..##','#.P.#','#.@.#','#####']);
  const a=drift(m,m.s,{q:-3});
  assert.equal(a.support,-8);
  assert.equal(tile(m,a.s,2),'.');
  assert.equal(tile(m,a.s,-4),'P');
  const b=drift(m,a.s,{q:a.support});
  assert.equal(b.support,-13);
  assert.equal(tile(m,b.s,-7),'#');
  assert.notEqual(key(a.s),key(b.s));
});
test('Registration keeps the open socket hidden by the body until a contrary reading',()=>{
  const m=chamber(['####','#@o#','####']);
  const a=drift(m,m.s,{dx:1});
  const terrain=new Map(m.map);terrain.set(2,'.');
  const v={terrain,x:2,gravity:-1};
  const pose=registration(m,m.s,a,v);
  assert.equal(pose.wrong,0);
  acquire(m,a,v,pose);
  assert.equal(tile(m,m.s,2),'o');
  const before=projected(m,m.s);
  assert.equal(compareStencil(before,before),true);
  assert.equal(compareStencil([[9,'.']],before),false);
});
test('An unknown extension is a frontier, never a credit',()=>{
  const m=chamber(['##.#','#@.#','####']);
  const z=drift(m,m.s,{dx:1});
  assert.equal(z.frontier,true);
  assert.equal(z.credit,undefined);
});
test('An approach can require keeping a support until arrival',()=>{
  const m=chamber([...Array(4).fill('####'),'##+#','##G#','#@.#',...Array(4).fill('####')]);
  const a=explore(m,2);
  assert.deepEqual(a.ops,[{dx:1},{q:-2}]);
  assert.equal(a.why,'contact');
  assert.equal(explore(m,1),undefined);
});
test('Spreading material may enable a lateral route below an unsafe shaft',()=>{
  const m=chamber(['##!!##','#.P..#','##..+#','#@...#','######']);
  const z=scaffold(m,10);
  assert.equal(z.why,'contact');
  let s=m.s;
  for(const op of z.ops){
    const t=drift(m,s,op);
    assert(!t.lost);
    s=t.s;
  }
  assert.equal(tile(m,s,s.p),'+');
});
