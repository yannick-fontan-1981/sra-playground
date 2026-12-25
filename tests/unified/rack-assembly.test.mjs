import test from 'node:test';
import assert from 'node:assert/strict';
import {apply,advance,thread,sequences,fitsGoal,marks,bound} from '../../src/gsa/rack-motion.mjs';
import {prepare,rackPlan} from '../../src/gsa/rack-planning.mjs';

const free=(v,n)=>({v,free:true,rail:Array.from({length:n},(_,i)=>i)});
function field(){
  return {w:5,h:4,walls:new Set(),tones:[3,7],tools:[free(false,4)],
    goals:[{k:0,want:[3,7]}],s:{a:[1,1],loc:[6,7],focus:0}};
}
test('axial pressure pushes a train, then pierces its blocked first member',()=>{
  const m=field();
  const a=advance(m,m.s,4),b=advance(m,a,4),c=advance(m,b,4);
  assert.deepEqual(a.loc,[7,8]);
  assert.deepEqual(b.loc,[8,9]);
  assert.deepEqual(thread(m,b,0),[]);
  assert.deepEqual(c.loc,[8,9]);
  assert.deepEqual(thread(m,c,0),[3]);
  assert.deepEqual(advance(m,c,3).loc,[7,9]);
});
test('a retraction slides through a pinned load without displacing it',()=>{
  const m=field();
  m.tools.push({...free(true,5),free:false});
  const s={...m.s,a:[1,2,1,3]};
  assert.equal(bound(m,s,1,6),true);
  const a=advance(m,s,3);
  assert.deepEqual(a.loc,s.loc);
  assert.deepEqual(thread(m,a,0),[]);
  assert.deepEqual(thread(m,a,1),[3]);
  assert.deepEqual(advance(m,s,1).loc,[1,7]);
});
test('a transverse obstacle stops a whole stroke even when one lane is clear',()=>{
  const m=field();
  m.walls.add(11);
  const s={...m.s,a:[1,3]};
  assert.equal(advance(m,s,2),s);
  assert.deepEqual(advance(m,s,1).loc,[1,2]);
});
test('a single cube can occupy the required crossing of two independent supports',()=>{
  const m=field();
  m.tools.push(free(true,5));
  m.goals.push({k:1,want:[7]});
  prepare(m);
  const s={...m.s,a:[1,3,2,2]};
  assert.deepEqual([...m.shared],[7]);
  assert.ok(fitsGoal(m,sequences(m,s)));
  const z=apply(m,s,{take:1});
  assert.deepEqual(z.a,s.a);
  assert.deepEqual(advance(m,z,2).a,[1,3,2,3]);
  assert.deepEqual(advance(m,s,2).a,[2,3,2,2]);
  assert.deepEqual(marks(m,sequences(m,{...s,a:[1,3,3,2]})),[[true,true],[false]]);
});
test('the planner respects stroke count, ignores gaps and distinguishes order from a set',()=>{
  const m=prepare(field());
  assert.ok(!rackPlan(m,3));
  const p=rackPlan(m,4);
  let s=m.s;
  for(const op of p.path)s=apply(m,s,op);
  assert.ok(fitsGoal(m,sequences(m,s)));
  assert.ok(fitsGoal(m,sequences(m,{...s,loc:[5,9]})));
  assert.ok(!fitsGoal(m,sequences(m,{...s,loc:[9,5]})));
});
