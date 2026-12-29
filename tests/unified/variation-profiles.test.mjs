import test from 'node:test';
import assert from 'node:assert/strict';
import {samePattern,supportsTogether,proposeProfiles,assessProfiles,profileCounts,describeProfiles}
  from '../../src/gsa/factors/visible-profiles.mjs';
import {MaterialAnalogies,arbitrationCounts} from '../../src/gsa/factors/variations/situations.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';

test('Covariation accepts positive units but requires independent readings for simultaneous properties',()=>{
  assert(samePattern([2,5,-1],[4,9,-1]));
  assert(!samePattern([2,5,-1],[4,-1,9]));
  assert(!samePattern([2,5,-1],[4,9,1]));
  assert(!samePattern([1,1,1],[2,2,2]));
  const two=[[1,1,3],[4,4,8]];
  assert(!supportsTogether(two,[[5,5,6]]));
  assert(!supportsTogether(two,[[5,5,6],[5,6,5]]));
  assert(supportsTogether(two,[[5,5,6],[5,5,9]]));
  assert(!supportsTogether([],[[0,1,2]]));
});
test('One quantity cannot serve as its own companion, the missing value is sealed and the comparison never adds an answer',()=>{
  const controls=[0,1,2].map(x=>({changed:x,perimeter:x*2+5}));
  const series=[0,1,2],values=series.slice();
  for(const t of [series,values])Object.defineProperty(t,3,{get(){throw Error('leak')}});
  const sources=['a','b'].map(axis=>({axis,field:'reading',series}));
  const match={cell:3,values,projections:[{value:0},{value:3}]};
  const answers=[{value:3,groups:[{key:'q1,2',sources}]}];
  const read=()=>[[0,0,1]];
  const before=proposeProfiles(answers,match,controls,read);
  assert.equal(before.predictions.direct.chosen,3);
  assert.equal(before.predictions.joint.supporting,0);
  controls.forEach((t,i)=>t.shifts=+(i===2));
  const active=proposeProfiles(answers,match,controls,read);
  assert.equal(active.predictions.joint.supporting,2);
  const counts=profileCounts();
  assessProfiles(counts,active,3);
  assessProfiles(counts,before,0);
  for(const t of describeProfiles(counts)){
    assert.equal(t.total,2);assert.equal(t.gained,1);assert.equal(t.lost,1);
    assert.equal(t.newRight,1);assert.equal(t.fresh,1);
  }
});
test('Actual public transitions trigger the comparison before the fourth value, without rerouting or changing the earlier witnesses',()=>{
  const start=()=>new MaterialAnalogies(undefined,undefined,undefined,undefined,arbitrationCounts());
  const a=start(),b=start();b.profiles=profileCounts();
  let xs=[3,3,3,3,3];
  const scene=()=>{
    const rows=Array.from({length:18},()=>Array(18).fill(0));
    xs.forEach((x,i)=>rows[2+i*3][x]=i+1);
    return scan(rows);
  };
  let s=scene();
  const step=(d,n,ref,aa,bb)=>{
    xs=xs.map((x,i)=>i<n?x===3?8:3:x);
    const next=scene(),c={d};
    const event=transition(s,c,next,ref);
    const u=a.observe(event,c,aa),v=b.observe(event,c,bb);
    assert.deepEqual(u,v);
    s=next;
  };
  [0,0,1,2].forEach((n,i)=>step(i>1?3:2,n,'r'+i));
  const first={relation:'response',command:{d:3},utility:1},second={...first,command:{d:4},utility:.99};
  const ask=q=>q.propose(s,first,[first,second],5,()=>false);
  const p=ask(a),q=ask(b);
  assert.deepEqual(q,p);
  assert.equal(q.choice.command.d,4);
  assert.equal(b.profiles.directtotal,0);
  step(4,3,'out',p.proof,q.proof);
  for(const row of describeProfiles(b.profiles)){
    assert.equal(row.total,1);assert.equal(row.fresh,1);
    assert.equal(row.correct,row.newRight);
  }
  assert.deepEqual(configuration('factoredvisibleprofileswithoutvisibleprofiles'),configuration('factoredneedchoice'));
});
