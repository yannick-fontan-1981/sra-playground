import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {outlook} from '../../src/gsa/factors/recurrence.mjs';
import {assemblies,references,orbits,remaining,preserves,propensity,checkReference,
  intentions,bindGoals,projections} from '../../src/gsa/factors/alignment.mjs';
import {examine,evaluate,converged,orientationFor} from '../../scripts/unified/teach-reference.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {compare} from '../../scripts/unified/reference-invariance.mjs';
import {mentors} from '../../scripts/unified/distill-records.mjs';

const matrix=(n,m)=>Array.from({length:n},()=>Array(m).fill(0));
function block(rows,x,y,side,color){
  for(let j=0;j<side;j++)for(let i=0;i<side;i++)rows[y+j][x+i]=color;
}
function layout(x=4,columns=[12,18],y=7){
  const rows=matrix(24,30);
  for(const [i,j] of columns.entries()){
    for(const u of [-1,2])for(const v of [-1,2])rows[y+v][j+u]=1;
    block(rows,j,y,2,3);
    block(rows,x,7+6*i,2,1);
  }
  return rows;
}
test('two neighbouring sets of witnesses can suggest a third unsupported target',()=>{
  const s=scan(layout());
  assert.equal(orbits(s).length,3);
  const [f]=assemblies(s);
  assert.equal(f.stock.length,2);
  assert.deepEqual(f.marks.map(t=>t.p[0]).sort((x,y)=>x-y),[12,18]);
  const candidates=references(s).filter(t=>t.traits.rotation);
  assert.equal(candidates.filter(t=>t.structured).length,2);
  assert.equal(candidates.find(t=>!t.structured).m.p[0],15);
});
test('support uses true centres under rotation, renaming and resampling',()=>{
  const a=layout(),b=a[0].map((_,x)=>a.map(row=>row[x]).reverse());
  const c=b.flatMap(row=>Array(3).fill(row.flatMap(t=>Array(3).fill(9-t))));
  const [v]=assemblies(scan(c));
  assert.equal(v.color,8);
  assert.equal(v.stock.length,2);
  assert.deepEqual(v.marks.map(t=>t.center).sort((x,y)=>x[1]-y[1]),
    [[47*3-15*3-1,25*3+2],[47*3-15*3-1,37*3+2]]);
});
test('a lost reference cannot be mistaken for satisfaction',()=>{
  const s=scan(layout(4,[12])),near=scan(layout(8,[12])),at=scan(layout(12,[12]));
  const plan=references(s).find(t=>t.structured);
  const broken=layout(12,[12]);broken[6][11]=0;
  assert.equal(remaining(plan,s),plan.nearest);
  assert(remaining(plan,near)<plan.nearest);
  assert.equal(remaining(plan,at),0);
  assert.equal(preserves(plan.m,scan(broken)),false);
  const a=examine(s,[near,at]).find(t=>t.structured),b=examine(s,[near,scan(broken)]).find(t=>t.structured);
  assert(converged(a));assert(!converged(b));
  assert.equal(b.final,null);
});
test('records preserve ties and alternatives even when one result is invisible',()=>{
  const s=scan(layout()),map=intentions(s);
  assert.equal(map.proof.ties,2);
  const g=representation(s,'o',1);
  bindGoals(map,g);
  const claims=examine(s,[]);
  assert(claims.every(q=>!q.trials&&!converged(q)));
  const row=evaluate(claims);
  assert.equal(row.methods.joint.auroc,null);
  assert.equal(row.methods.joint.correct,0);
  const {q}=map.selected[0];
  assert.equal(propensity(q,null,{noConsilience:true}).support,0);
  assert.equal(intentions(s,null,{noRings:true}).proof.frames,0);
});
test('a measured transition can be projected to an unoccupied point without clicking a witness',()=>{
  const a=scan(layout(4,[12])),b=scan(layout(6,[12]));
  const h=outlook(a,b,{d:6,p:[4,7]},[6]);
  assert(!projections(b,h).some(t=>t.mark.parts.length===4));
  const list=projections(b,h,10,false,intentions(a));
  const goal=list.find(t=>t.mark.parts.length===4);
  assert.equal(goal.left,3);
  assert.deepEqual(goal.predicted,[12,7]);
  assert(goal.support.support>0);
});
test('a mere density of marks does not entail one role per member',()=>{
  const s=layout();block(s,4,13,2,0);
  assert.equal(assemblies(scan(s)).length,0);
  const t=matrix(32,32);
  for(let j=1;j<31;j+=2)for(let i=1;i<31;i+=2)t[j][i]=2;
  assert.equal(assemblies(scan(t)).length,0);
});
test('the anonymous orientation prior and geometry can be withdrawn separately',async()=>{
  for(const m of mentors)checkReference(orientationFor(m.code));
  const c=mentors[0].code,p='factoredlandmarks';
  const [full]=await trainingPacket(p,c),[empty]=await trainingPacket(p+'withoutorientation',c);
  assert.deepEqual(full.orientation,orientationFor(c));
  assert(!empty.orientation);
  assert(configuration(p+'withoutorientation').orientGoals);
  assert(!configuration(p+'withoutgoals').orientGoals);
  assert(configuration(p+'withoutconsilience').noConsilience);
  assert.throws(()=>checkReference({...full.orientation,trace:[]}));
});
test('reading order and the side of a half-pixel centre cannot change the shortlist',()=>{
  const grid=layout();
  grid[1][6]=4;grid[2][7]=4;grid[19][3]=4;
  block(grid,10,19,2,8);
  grid[8][15]=6;
  grid[14][21]=7;
  const table=compare(grid,orientationFor(mentors[0].code));
  for(const [name,row] of Object.entries(table)){
    assert.deepEqual(row,table.original,name);
  }
});
