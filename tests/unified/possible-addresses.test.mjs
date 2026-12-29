import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {AddressSpace,candidates,centers} from '../../src/gsa/factors/possible-addresses.mjs';

function broken(pattern=1,ox=2,oy=2){
  const side=18*pattern;
  return scan(Array.from({length:side},(_,y)=>Array.from({length:side},(_,x)=>{
    const dx=Math.floor(x/pattern)-ox,dy=Math.floor(y/pattern)-oy;
    const marked=i=>i>=0&&i<12&&i%5<=1;
    return marked(dx)&&marked(dy)&&!(Math.floor(dx/5)===1&&Math.floor(dy/5)===1)?8:4;
  })));
}
const open={relation:'responseTo',utility:.3,command:{d:6,p:[2,2]}};
const yes={public:{effect:{clear:true}}};
const no={public:{effect:{clear:false}}};
const free=()=>false;
test('an inferred site can have no component at its centre',()=>{
  for(const m of [1,2,3]){
    const s=broken(m),t=new AddressSpace(),c=t.propose(s,[6],undefined,12,free);
    assert.equal(c.proof.kind,'holes');
    assert.equal(s.label(c.p).bounded,false);
    assert.ok(c.p.every(x=>Math.floor(x/m)===7));
    assert.equal(s.objects.some(q=>key(q.point)===key(c.p)),false);
    const q=candidates(s).get(key(c.p));
    assert.ok(q.forms.size>1);
    assert.equal(q.forms.has('common'),false);
  }
});
test('a contour and its recipient have separate addresses, without duplicate interior probes',()=>{
  const s=scan(Array.from({length:17},(_,y)=>Array.from({length:19},(_,x)=>
    Number(Math.max(Math.abs(x-8),Math.abs(y-7))===3))));
  const a=candidates(s),t=a.get('8,7');
  assert.ok(t.forms.has('interiors'));
  assert.ok(t.forms.has('midpoint'));
  assert.ok(t.forms.has('common'));
  const n=new AddressSpace().propose(s,[6],undefined,11,free);
  assert.notEqual(n&&key(n.p),'8,7');
  const f=scan(Array.from({length:13},()=>Array(9).fill(4)));
  let count=0;centers(f,()=>count++);assert.equal(count,0);
  assert.equal(candidates(f).size,0);
});
test('a confirmed programme and an absent gesture remain out of scope',()=>{
  const s=broken(),t=new AddressSpace();
  for(let i=0;i<4;i++)t.observe(s,open.command,no,false);
  for(const protectedPlan of [{...open,route:[6]},{...open,relation:'goal'},{...open,command:{d:3}}])
    assert.equal(t.propose(s,[6,3],protectedPlan,4,free),undefined);
  assert.equal(t.propose(s,[1,3,5],undefined,8,free),undefined);
  assert.equal(t.propose(s,[6],undefined,0,free),undefined);
  assert.equal(t.propose(s,[6],undefined,4,()=>true),undefined);
});
test('the public effect updates the chosen family, no response is distinct from no measurement',()=>{
  const s=broken(),t=new AddressSpace();
  assert.equal(t.propose(s,[6],open,4,free),undefined);
  for(let i=0;i<3;i++)t.observe(s,open.command,no,false);
  const a=t.propose(s,[6],open,4,free);
  assert.equal(a.proof.kind,'holes');
  t.observe(s,a,yes,false);
  assert.equal(t.counts.effective,1);
  const shifted=broken(1,3,1),b=t.propose(shifted,[6],open,3,free);
  assert.equal(b.proof.kind,'holes');assert.notDeepEqual(a.p,b.p);
  t.observe(shifted,b,undefined,false);
  assert.equal(t.counts.interrupted,1);
  assert.equal(t.counts.unaffected,0);
  t.boundary();assert.equal(t.remembered,undefined);
  assert.equal(t.history.get('holes').yes,1);
  assert.equal(t.learning.count,4);
  const c=t.propose(s,[6],undefined,3,free);
  t.observe(s,c,undefined,true);
  assert.equal(t.counts.credits,1);
});
test('a replaced proposal gets no credit and no inferred reading',()=>{
  const s=broken(),t=new AddressSpace();
  t.propose(s,[6],undefined,1,free);
  t.observe(s,{d:1},yes,true);
  assert.equal(t.learning.count,0);assert.equal(t.counts.credits,0);
  assert.equal(t.counts.interrupted,1);
});
