import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {MotionChanges,actualMotion,confirmed,transfer,margins,probability} from '../../src/gsa/factors/movement-changes.mjs';
const seen=(x,ground=5,extra=[])=>{
  const view=Array.from({length:8},()=>Array(10).fill(0));
  view[2][4]=ground;
  for(const [i,j,v]of extra)view[j][i]=v;
  view[2][x]=1;
  return scan(view);
};
const probe=(t,d=4)=>t.proposals([d]).find(p=>t.transition.before.all[p.id].color===1);
test('a template is transported as a proposed relation, including an inverted or sideways movement',()=>{
  assert.deepEqual(transfer([-2,0],4,1),[0,2]);assert.equal(transfer([0,-2],4,1).join(),'-2,0');
  assert.throws(()=>transfer([1,2],5,3));
  const t=new MotionChanges();t.observe(seen(1),4,seen(2));
  const p=probe(t,2);
  assert.deepEqual(p.left.target,[1,3]);assert.deepEqual(p.right.target,[2,3]);
  assert.equal(p.repeat,false);
});
test('a local refusal argues against a surface, a new appearance reopens the issue',()=>{
  const t=new MotionChanges();t.observe(seen(2),4,seen(3));
  let p=probe(t);
  assert.equal(p.left.permitted,true);assert.equal(p.right.permitted,false);
  assert.equal(p.left.yes,1);assert.equal(p.right.no,0);
  t.observe(seen(3),4,seen(3));p=probe(t);
  assert.equal(p.right.no,1);assert(probability(p.right,.7)<.5);
  t.observe(seen(3),6,seen(3,0));p=probe(t);
  assert.equal(p.right.no,0);assert.equal(p.right.yes,1);
  assert(p.facts.includes('other permission'));assert(p.facts.includes('opposing testimony'));
  assert(margins(p.right,{p:.2}).mixed>.5);assert.throws(()=>probability(p.right,2));
  t.clear();assert.deepEqual(t.proposals([4]),[]);
});
test('absence of a unique correspondence is never a negative permission',()=>{
  const t=new MotionChanges(),first=seen(2),next=seen(3),copy=seen(4,5,[[6,7,1]]);
  t.observe(first,4,next);
  const p=probe(t);
  assert.equal(confirmed(actualMotion(next,p.recipient,copy,p.right.target)),undefined);
  assert.equal(confirmed(actualMotion(next,p.recipient,first,p.right.target)),undefined);
  assert.equal(confirmed(actualMotion(next,p.recipient,next,p.right.target)),false);
  assert.equal(confirmed(actualMotion(next,p.recipient,seen(4),p.right.target)),true);
  t.observe(next,4,copy);assert.equal(probe(t),undefined);
});
test('a change in direction law cannot silently inherit a permission vote',()=>{
  const t=new MotionChanges();t.observe(seen(2),4,seen(3));t.observe(seen(3),4,seen(2));
  assert.equal(probe(t).right.yes,1);
  assert.deepEqual(probe(t).right.target,[1,2]);
  t.observe(seen(2),'undo',seen(3));assert.equal(t.known.size,0);
});
test('recolouring is invisible to the portable forecasts and material names do not leave memory',()=>{
  const supply=m=>{
    const t=new MotionChanges();
    t.observe(...[2,4,3].map((n,i)=>i===1?n:scan(seen(n).rows.map(row=>row.map(m)))));
    return t.proposals([1,2,3,4]);
  };
  assert.deepEqual(supply(x=>x),supply(x=>15-x));
});
