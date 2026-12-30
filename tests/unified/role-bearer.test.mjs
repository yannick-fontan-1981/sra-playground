import assert from 'node:assert/strict';
import test from 'node:test';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {landmarks,bearer,displacementTrial,readDisplacement} from '../../src/gsa/factors/role-bearer.mjs';
import {verdict} from '../../scripts/unified/bearer-comparison.mjs';

const cell=(a,b)=>[[a,a,a],[a,b,a],[a,a,a]];
const full=x=>Array.from({length:3},()=>[x,x,x]);
const grid=(...cells)=>emblems({cells:cells.map((lines,i)=>({p:[i,0],lines,code:JSON.stringify(lines)}))});
function setup(){
  const [main,dot]=grid(cell(3,5)).cells[0].fragments;
  const fragments=new Map([[main.tag,new Set(['a','b'])],[dot.tag,new Set(['a','b'])]]);
  const marks=landmarks({d:3,phase:[0,0],tracked:{tag:main.tag}},{fragments});
  return {marks,main,dot};
}
test('A constant part can locate a changed carrier, even after a change in the dominant pigment',()=>{
  const {marks}=setup(),m=grid(full(0),cell(8,5),full(0));
  assert.equal(bearer(m,marks,'primary'),undefined);
  assert.deepEqual(bearer(m,marks,'parts').p,[1,0]);
  const q=displacementTrial(m,marks,4);
  assert.deepEqual(q.to,[2,0]);
  const r=readDisplacement(q,grid(full(0),full(0),cell(8,5)));
  assert(r.step&&!r.still);
  assert.equal(readDisplacement(q,grid(full(0),full(0),cell(2,4))),undefined);
});
test('A shape can nominate a previously unseen assignment but cannot provide a new witness after the reply',()=>{
  const {marks}=setup(),m=grid(full(0),cell(9,2),full(0));
  assert.equal(bearer(m,marks,'parts'),undefined);
  const t=displacementTrial(m,marks,3);
  assert.equal(t.method,'shape');
  assert.equal(readDisplacement(t,grid(cell(7,6),full(0),full(0))),undefined);
  assert.equal(readDisplacement(t,grid(cell(9,2),full(0),full(0))).step,true);
  const wrong=readDisplacement(t,grid(full(0),full(0),cell(9,2)));
  assert(!wrong.step&&!wrong.still);
  assert.equal(displacementTrial(m,marks,5),undefined);
});
test('Neither a plausible direction nor a previously dominant fragment wins a conflict',()=>{
  const {marks}=setup();
  assert.equal(bearer(grid(cell(9,2),cell(7,6)),marks),undefined);
  assert.equal(bearer(grid(cell(3,2),cell(7,5)),marks),undefined);
  const t=displacementTrial(grid(cell(3,5),full(0)),marks,4);
  assert.equal(readDisplacement(t,grid(cell(3,9),cell(4,5))),undefined);
  assert.equal(readDisplacement(t,undefined),undefined);
});
test('Repeated agreement along one direction never excludes a constant drift',()=>{
  const trial=(d,delta,serial=1)=>({d,serial,entries:Array(3).fill({p:[0,0],delta})});
  const rows=[{records:[[trial(3,[-1,0]),trial(3,[-1,0]),trial(2,[-1,0]),trial(1,[-1,0])]]}];
  const a=verdict(rows).shape;
  assert.equal(a.constant,4);
  assert.equal(a.right,2);
  assert.equal(a.afterContrast,0);
  assert.equal(a.drift,2);
  rows[0].records=[ [trial(4,[1,0]),trial(2,[0,1]),trial(3,[-1,0]),trial(4,[1,0],2)] ];
  assert.equal(verdict(rows).shape.afterContrast,1);
});

import {extendedModes} from '../../scripts/unified/bearer-comparison.mjs';
import {read} from '../../scripts/unified/harness.mjs';
test('A set of co-located parts can dominate an old colour on the stationary object',()=>{
  const {marks}=setup();
  const fragment=[[3,3,3],[3,0,3],[3,3,3]];
  const m=grid(cell(7,5),fragment,full(0));
  assert.equal(bearer(m,marks,'parts'),undefined);
  assert.equal(displacementTrial(m,marks,4,'coherent'),undefined);
  assert.equal(displacementTrial(m,marks,4,'continuous',[0,0]).p[0],0);
  // The second cell supplies the rim but not the second stable
  // part of this three-part learned role.
  const split=grid([[4,4,4],[4,5,6],[4,4,4]],[[3,3,3],[3,2,3],[3,3,3]],full(0));
  const sig=split.cells[0].fragments;
  const mixed={...marks,forms:new Set([...marks.forms,...sig.map(f=>f.form)])};
  // Neither shape set includes the other. They must not be ranked
  // merely by the number of their named parts.
  assert.equal(displacementTrial(split,mixed,4,'coherent'),undefined);
});
test('A compound preserved under new pigment can be followed by the original bound labels',()=>{
  const {marks}=setup();
  const pair=grid([[1,1,1],[1,2,3],[1,1,1]],[[8,8,8],[8,5,8],[8,8,8]],full(0));
  const observed=pair.cells[0].fragments;
  const family={...marks,forms:new Set(observed.map(x=>x.form))};
  assert.deepEqual(displacementTrial(pair,family,4,'coherent').p,[0,0]);
});
test('The previous forecast uses the last measured destination only across adjacent moves',()=>{
  const a=read('docs/unified/evidence/U615b-bearer.json.gz');
  const b=read('docs/unified/evidence/U615c-bearer.json.gz');
  assert.deepEqual(verdict(b.rows,extendedModes),b.totals);
  assert.deepEqual(verdict(b.rows),a.totals);
  const cells=b.rows.flatMap(t=>t.records.flat());
  assert.equal(cells.length,4774);
  const overlap=cells.filter(t=>t.entries[0]?.delta&&t.entries[4]?.delta);
  assert.equal(overlap.length,3462);
  assert(overlap.every(t=>String(t.entries[0].delta)===String(t.entries[4].delta)));
  assert.deepEqual(extendedModes.map(k=>b.totals[k].right),[3318,4246,4254,4386,4402]);
  assert.equal(b.totals.continuous.extra,1088);
  assert.equal(b.totals.continuous.lost,4);
  for(const r of b.rows)for(const x of r.records)for(const t of x)t.entries.length=3;
  assert.deepEqual(b.rows,a.rows);
});
