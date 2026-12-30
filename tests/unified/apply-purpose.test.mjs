import test from 'node:test';
import assert from 'node:assert/strict';
import {ApplyPurpose} from '../../src/gsa/factors/apply-purpose.mjs';
import {ViewConditions} from '../../src/gsa/factors/world-readiness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const point=x=>({d:6,p:[x,4]});
const scene=(color=4)=>{
  const grid=Array.from({length:10},()=>Array(16).fill(0));
  grid[4][3]=2;grid[4][7]=color;grid[4][12]=7;
  return scan(grid);
};
const plan=x=>({relation:'responseTo',command:point(x)});
const ask=(m,s=scene(),x=12,guard=false)=>m.ask(s,[6],plan(x),4,()=>false,guard);
function prior(options={}){
  const m=new ApplyPurpose({apply:true,...options});
  m.observe(scene(),point(3),true,false);
  m.observe(scene(3),point(7),true,true);
  return m;
}
test('prepare a known endpoint and confirm the new recipient only after the effect',()=>{
  const m=prior();
  const a=ask(m);assert.deepEqual(a.p,point(3).p);assert(!m.follow);
  m.observe(scene(),point(3),true,false);
  const b=ask(m,scene(3));
  assert.deepEqual(b.p,point(7).p);assert.equal(b.proof.phase,'consumer');
  assert.equal(m.stats.delivered,0);
  m.observe(scene(3),point(7),true,true);
  assert.equal(m.stats.delivered,1);assert.equal(m.stats.different,2);
  assert(!m.follow&&!m.pending);
});
test('a silent, replaced, restored or protected attempt cannot certify a pair',()=>{
  const m=prior();ask(m);m.observe(scene(),point(3),false,false);
  assert(!m.follow);assert.equal(m.stats.withheld,1);
  const n=prior();ask(n);n.observe(scene(),point(7),true,true);
  assert.equal(n.stats.interrupted,1);assert.equal(n.stats.succeeded,0);
  const p=prior();ask(p);p.observe(scene(),point(3),true,false);p.boundary(true);
  assert(!p.follow);assert.equal(p.pairs.endings.length,1);
  const r=prior();assert(!ask(r,scene(),12,true));assert(!r.pending);
  const t=prior();ask(t);t.observe(scene(),point(3),true,false);
  assert(!ask(t,scene()));assert.equal(t.stats.contradicted,1);
});
test('agreement, observation-only measurement and a replaced proposal remain distinct',()=>{
  const m=prior();
  assert(!ask(m,scene(),3));
  m.observe(scene(),point(3),true,false);
  assert.equal(m.stats.same,1);assert.equal(m.stats.projected,0);
  const n=prior({apply:false});
  assert(!ask(n));assert.equal(n.stats.offered,1);
  n.observe(scene(),point(12),true,false);
  assert(!n.follow&&!n.pending);assert(!n.stats.issued);
  const q=prior();
  assert(!q.ask(scene(),[6],plan(12),1,()=>false));
  assert(!q.ask(scene(),[6],plan(12),3,()=>true));
});
test('before any credit only the response hypothesis can be proposed at a stall',()=>{
  const run=bootstrap=>{
    const m=new ApplyPurpose({apply:true,bootstrap});
    m.observe(scene(),point(3),true,false);
    m.observe(scene(3),point(7),true,false);
    m.observe(scene(),{d:5},false,false);
    m.observe(scene(),{d:5},false,false);
    ask(m);return m;
  };
  assert.equal(run(false).stats.generated,0);
  const p=run(true);assert.equal(p.stats.generated,1);assert.equal(p.stats.credited,0);
});
test('the runtime can omit six controls without changing the selected measurements',()=>{
  const a=new ViewConditions(),b=new ViewConditions({localOnly:true});
  for(const [i,ink]of [2,3,5,5,2,6,3,4,5].entries()){
    const s=scene(ink),one=a.before(s),two=b.before(s);
    for(const h of [1,2])assert.equal(one[h].local,two[h].local);
    a.after(true,i%3===2);b.after(true,i%3===2);
  }
});
