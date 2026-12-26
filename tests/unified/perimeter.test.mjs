import assert from 'node:assert/strict';
import test from 'node:test';
import {perimeter,underStroke} from '../../src/gsa/factors/perimeter.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {parts} from '../../src/gsa/factors/facets.mjs';
import {scopeTest,discriminate} from '../../src/gsa/factors/scope.mjs';
import {indexWorld,retrospective,configure} from '../../src/gsa/factors/processes.mjs';

function scene(d,r,tone,stroke){
  const w=d*11,rows=Array.from({length:w},()=>Array(w).fill(1));
  const a=d*5,b=a-d*r,e=a+d*(r+1)-1;
  for(let j=b;j<=e;j++)if(stroke(j-b)){
    rows[j][b]=rows[j][e]=rows[b][j]=rows[e][j]=tone;
  }
  rows[a+(d>>1)][a+(d>>1)]=8;
  const m=tiles({w,h:w,rows},d,[0,0]),actor=m.at([5,5]);
  parts(actor);return {m,actor};
}
test('the centre and span survive a palette change and disconnected strokes',()=>{
  for(const r of [1,2,3])for(const d of [3,5])for(const tone of [2,8])
    for(const stroke of [()=>true,j=>!(j%2),j=>j%5<3]){
      const {m,actor}=scene(d,r,tone,stroke),q=perimeter(m,actor);
      assert.equal(q?.tone,tone);
      assert.equal(q.radius,r);
      assert.equal(q.covered,4);
    }
});
test('a fixed frame becomes off centre after a move, absence is not a perimeter',()=>{
  const {m,actor}=scene(3,2,2,()=>true);
  assert.equal(perimeter(m,m.at([6,5]),perimeter(m,actor)),undefined);
  const no=scene(5,1,2,()=>false);
  assert.equal(perimeter(no.m,no.actor),undefined);
});
test('strip the superposed perimeter but keep a same-colour feature off the stroke',()=>{
  const {m,actor}=scene(3,2,7,()=>true);
  const q=perimeter(m,actor),t=m.at([3,6]);
  t.lines[1][1]=7;
  const clean=underStroke(t,q);
  assert.equal(clean[1][1],7);assert.equal(clean[1][0],1);
  assert.equal(t.lines[1][0],7);
  const face={center:7,lines:[[6,1,1],[6,7,1],[6,1,1]]};
  parts(t);
  assert.deepEqual(underStroke(t,q,[face]),face.lines);
});
function world(crates){
  const w=11,n=w*w;
  const base={turn:0,agents:[60],crates,mirrors:[],threats:[],bridges:[]};
  const step=[0,-w,w,-1,1].map(v=>Array.from({length:n},(_,i)=>i+v));
  return indexWorld({base,w,h:w,count:n,step,gates:[],conditions:[],wall:[],water:[]});
}
test('a diagonal point on the edge distinguishes a square, a diamond and a larger field',()=>{
  const g=world([36,37,79,93]);
  const a=scopeTest(g,g.base,4,2);
  assert.deepEqual(a.enclosed.crates,[37,38,79,93]);
  assert.deepEqual(discriminate(a,a.enclosed),{matches:['enclosed'],evidence:1});
  assert.equal(discriminate(a,a.passive).evidence,-1);
  assert.deepEqual(g.base.crates,[36,37,79,93]);
});
test('a shared forecast or a full miss does not identify an aura',()=>{
  const g=world([61]),a=scopeTest(g,g.base,4,2);
  assert.equal(discriminate(a,a.push).evidence,0);
  assert.equal(discriminate(a,{...a.push,crates:[74]}).evidence,0);
  assert.equal(scopeTest(g,g.base,5,2),undefined);
});
test('reveal a hidden actuator without backdating a successful prediction',()=>{
  const g=world([30]),gate={i:30,open:false,dir:4};
  const c={plates:[61],linked:[gate]};
  g.gates.push(gate);g.conditions.push(c);g.barrier[30]=gate;gate.condition=c;
  configure(g,g.base,{op:'all'});
  const outcome={...g.base,agents:[61],crates:[31]};
  const original=gate.reversed;
  assert.equal(retrospective(g,g.base,4,{area:1},outcome,[30]),true);
  assert.equal(gate.reversed,original);
  assert.deepEqual(g.base.crates,[30]);
});
