import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {resolution,AnticipateEnding} from '../../src/gsa/factors/anticipate-ending.mjs';
import {chronological,audit} from '../../scripts/unified/ending-timing.mjs';

const click=x=>({d:6,p:[x,4]});
const rows=()=>{
  const r=Array.from({length:10},()=>Array(16).fill(0));
  r[4][3]=2;r[4][7]=3;r[4][9]=7;
  return r;
};
const data=()=>[3,7,3,7].map((x,i)=>({menu:[6],view:rows(),action:6,point:{x,y:4},changed:true,credit:!!(i%2)}));

test('an intermediate use can remove one ambiguity, not promote a weaker positive',()=>{
  const a={positive:.8,negative:.9},b={positive:.8,negative:.7},c={positive:.79,negative:.2};
  const r=resolution([a,b,c]);
  assert(r.resolved&&!r.unique&&!r.specific);
  assert.equal(r.target,b);
  const q=resolution([a,c]);
  assert(!q.resolved&&q.unique&&!q.specific);
  assert.equal(q.first,a);
});
test('first occurrence is not an ending until measured, undo prevents a spurious pair',()=>{
  const s=scan(rows()),m=new AnticipateEnding();
  const ask=()=>m.predict(s,[click(3),click(7)]);
  m.observe(s,click(3),true,false);assert(!ask());
  m.observe(s,{d:'undo'},false,false);
  m.observe(s,click(7),true,true);assert(!ask());
  m.observe(s,click(3),true,false);
  m.observe(s,click(7),true,true);
  assert.equal(m.endings.length,1);
  assert.deepEqual(ask().first.b,click(3));
  assert.deepEqual(ask().first.a,click(7));
  m.observe(s,click(3),true,false);
  m.observe(s,click(7),true,false);
  assert.equal(m.endings.length,1);
  assert(!ask().specific);
});
test('future commands and their outcomes remain external to the free suggestion',()=>{
  const rows=data(),limits={menu:8,recent:160};
  const a=chronological(rows,limits);
  assert(!a[0].warm&&!a[1].warm&&a[2].warm);
  const before=audit(a[2],rows);
  assert(before.verdict.free.unconditional.win);
  rows[2].point.x=9;rows[2].credit=true;rows[3].point.x=1;
  const b=chronological(rows,limits);
  assert.deepEqual(b[2].free,a[2].free);
  assert.equal(b[2].given.first.b.p[0],9);
  assert(!audit(b[2],rows).verdict.free.unconditional.win);
});
