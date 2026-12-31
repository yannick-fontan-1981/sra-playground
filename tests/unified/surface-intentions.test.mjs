import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {combine} from '../../scripts/unified/surface-trials.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';
import {enclosedCentre,inspectMove} from '../../src/gsa/factors/surface-roles.mjs';
import {initialise,nextCourse,followMove} from '../../src/gsa/factors/surface-intentions.mjs';

test('Empty enclosures need not be square and a broken boundary is inconclusive',()=>{
  const region=['0000000','0011100','0100010','1000001','0100010','0011100','0000000'].map(x=>x.split(''));
  assert(enclosedCentre(region,'0'));
  region[1][3]='0';
  assert(!enclosedCentre(region,'0'));
  region[1][3]='1';region[3][3]='1';
  assert(!enclosedCentre(region,'0'));
});
test('A carried mark can coexist with one that records an earlier passage',()=>{
  const a=[[3,2,3,0,0,0]],b=[[2,2,2,3,2,3]],left=[0,0,2,0],right=[3,0,5,0];
  assert.deepEqual(inspectMove(a,b,left,right,[2,3]),{moved:[3],retained:[2]});
  assert.deepEqual(inspectMove(a,[[0,0,0,3,0,3]],left,right,[2,3]),{moved:[3],retained:[]});
  assert.deepEqual(inspectMove(a,a,left,right,[2,3]),{moved:[],retained:[]});
});
const accounting=()=>({expanded:0,proposals:0,limited:false});
const command=i=>({d:6,p:[2*i,0]});
function setup(){
  const cells=[0,1,2,3,4].map(i=>({i,bbox:[2*i,0,2*i+1,0]}));
  const edges=[[1],[2,4],[3],[4],[]].map(list=>list.map(to=>({to,command:command(to)})));
  return initialise({g:{cells},edges,roles:{source:{i:0,marks:[7]},goals:[4]}});
}
test('The first common action can settle which route should follow',()=>{
  const a=setup(),b=setup();
  const first=nextCourse(a,[6],6,accounting());
  assert.equal(first.path.length,4);
  const before=[[7,0,0,0,0,0,0,0,0,0]];
  const x=followMove(a,before,[[0,0,7,0,0,0,0,0,0,0]],command(1),first);
  const y=followMove(b,before,[[3,0,7,3,0,0,0,0,0,0]],command(1),first);
  assert.deepEqual([x.now,y.now],['released','persistent']);
  assert.equal(y.expected,true);
  assert.equal(nextCourse(a,[6],5,accounting()).path[0].to,4);
  assert.equal(nextCourse(b,[6],5,accounting()).path[0].to,2);
});
test('A refused movement invalidates that edge alone and does not advance a stored suffix',()=>{
  const w=setup(),before=[[7,0,0,0,0,0,0,0,0,0]];
  const p=nextCourse(w,[6],5,accounting());
  const reply=followMove(w,before,before,command(1),p);
  assert.equal(reply.status,'refused');
  assert.equal(w.visited.size,1);
  assert.equal(w.suffix,undefined);
  assert.equal(nextCourse(w,[6],5,accounting()),undefined);
});
test('The expansion cap also accounts for a search that produces no route',()=>{
  const meter=accounting(),m=setup();
  assert.equal(tour({edges:m.edges,start:0,goal:4,budget:1,meter}),undefined);
  assert.equal(meter.expanded,1);
  assert(meter.limited);
});
test('The combined hypotheses recover both observed routes, also when revision is frozen',()=>{
  const v=read('docs/unified/evidence/U635b-surfaces.json.gz');
  assert.deepEqual(combine([v]).totals,v.totals);
  assert.equal(v.checked,527);
  assert.deepEqual(Object.values(v.totals).map(x=>x.won),[12,6,6,12,7]);
  for(const r of v.records)assert.equal(r.fixed.hash,r.active.hash);
  assert.equal(v.totals.active.projected,12);
  assert.equal(v.totals.active.expanded,621);
  assert.equal(v.totals.fixed.expanded,296);
  const other=read('docs/unified/evidence/U635c-surfaces.json.gz');
  assert.equal(other.records.length,33);
  assert.equal(other.totals.active.won,0);
  const views=read('docs/unified/evidence/U635d-surfaces.json.gz');
  assert.equal(views.records.length,70);
  assert.equal(views.totals.active.finished,20);
  assert.equal(views.totals.active.projected,120);
  assert.deepEqual(combine([views]).totals,views.totals);
});
