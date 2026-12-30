import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {PairedPurpose} from '../../src/gsa/factors/paired-purpose.mjs';
import {angle,binding} from '../../src/gsa/factors/operation-binding.mjs';
import {forecast} from '../../scripts/unified/directional-analogy.mjs';

const action=d=>({d});
const options=[1,2,3,4,5].map(action);
const scene=(x,y=5,blocked=false)=>{
  const a=Array.from({length:12},()=>Array(18).fill(0));
  a[y][x]=2;a[y][8]=3;
  if(blocked)a[y][x+1]=4;
  return scan(a);
};
test('a relative turn survives reorientation while a reversal remains distinct',()=>{
  assert.equal(angle(action(1),action(4)),angle(action(4),action(2)));
  assert.notEqual(angle(action(4),action(3)),angle(action(4),action(4)));
  assert.equal(angle(action(1),action(5)),undefined);
});
test('directional projections are tied to past evidence of the moving body',()=>{
  const read=binding({contact:true,project:true});
  const a=scene(4),b=scene(5),p={c:action(4),scene:a};
  const empty=read(b),t=read(b,p);
  assert(!empty.next(action(4),action(4)).relation.translated);
  assert(t.next(action(4),action(4)).relation.translated);
  assert(!read(scene(5,5,true),p).next(action(4),action(4)).relation.translated);
  assert(!t.next(action(5),action(4)).relation.translated);
  assert.throws(()=>binding({project:true}));
});
test('a movement can be the first operand and an alternative direction can produce the same contact',()=>{
  const m=new PairedPurpose({binding:binding({contact:true})});
  m.observe(scene(6),action(4),true,false);m.observe(scene(7),action(4),true,false);
  m.observe(scene(8),action(5),true,true);
  const r=m.completed.at(-1);
  assert(r.body.some(([k])=>k.startsWith('contact:reach/')));
  m.observe(scene(10),action(3),true,false);
  const q=m.prepare(scene(9),options);
  const v=q.ordinary.at(-1).scores;
  assert(v[2].prior>v[3].prior);
  assert.equal(q.proposals.length,5);
});
test('an untouched menu without any responsive pair supplies no artificial solution',()=>{
  const example={action:1,changed:true,menu:[1,2,3,4],view:scene(2).rows};
  const x=forecast([example],new Set([0]),{menu:8,recent:160});
  assert.deepEqual(x[0].proposed,{});
});

test('recording the permission to simulate is independent of changing the predicted role',()=>{
  const a=scene(5),s=scene(6),prior={c:action(4),scene:a};
  const read=(mark,imagine)=>binding({contact:true,project:true,mark,imagine})(s,prior)
    .next(action(4),action(4));
  const plain=read(false,false),marker=read(true,false),role=read(false,true),full=read(true,true);
  assert.deepEqual(plain.role,marker.role);
  assert.deepEqual(role.role,full.role);
  assert.deepEqual(plain.relation,role.relation);
  assert.deepEqual(marker.relation,full.relation);
  assert(!role.relation.translated);assert(full.relation.translated);
  assert.notDeepEqual(role.role,plain.role);
});
test('the current read can stay grounded even when learning uses a simulation',()=>{
  const register=binding({contact:true,project:true});
  const reading=binding({contact:true});
  const m=new PairedPurpose({binding:register,reading});
  const s=scene(6);
  m.observe(scene(5),action(4),true,false);
  const t=m.prepare(s,options);
  assert(t.proposals.every(v=>v.options.every(q=>!q.relation.translated)));
  m.observe(s,action(4),true,false);
  m.observe(scene(7),action(4),true,true);
  assert(m.completed.at(-1).next.relation.some(([k,v])=>k==='translated'&&v));
  assert.throws(()=>new PairedPurpose({reading}));
});
