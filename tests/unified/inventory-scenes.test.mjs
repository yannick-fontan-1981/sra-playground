import test from 'node:test';
import assert from 'node:assert/strict';
import {make,budget,laws,views,materialize} from '../../scripts/unified/inventory-scenes.mjs';
import {board} from '../../scripts/unified/novel-evaluation.mjs';
import {check,run} from '../../scripts/unified/inventory-evaluation.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

test('different dynamics share an opening and an input protocol with no answer key',()=>{
  for(const seed of [0,1,2]){
    const t=make(seed);
    assert.deepEqual(make(seed),t);
    assert(t.stats.every(v=>v.probability>=0&&v.probability<=1&&v.distance>=2&&v.distance<=5));
    for(const view of views){
      const publicFrames=laws.map(law=>board(materialize(t,view,law).observe(),1));
      assert.equal(new Set(publicFrames.map(digest)).size,1);
      assert.deepEqual(publicFrames[0].o.available_action_refs,['ACTION6']);
      assert.equal(publicFrames[0].left,budget);
    }
  }
});
test('annulling a probe or resetting costs a gesture even on an unchanged display',()=>{
  const world=materialize(make(0),'three','cyclic');
  const s=world.observe();
  assert.throws(()=>world.send({d:'undo'}));
  const a=world.send({d:6,point:[0,0]});
  assert(a.canUndo);
  const b=world.send({d:'undo'});
  assert.equal(digest(s.rows),digest(b.rows));
  assert.equal(b.left,budget-2);
  world.send({d:6,point:[0,0]});
  const c=world.send({d:'reset'});
  assert.equal(digest(s.rows),digest(c.rows));
  assert.equal(c.left,budget-4);
  assert(!c.canUndo);
});
test('the replay notices a fabricated observation or a victory label contradicted by the episode',()=>{
  const scene=make(1),world=()=>materialize(scene,'one','reassigned');
  const pilot={boundary(){},decide(b){
    return b.left===budget?{action:{action_ref:'ACTION6',data:{x:1,y:1}}}:undefined;
  },feedback(){}};
  const r=run({open:()=>pilot},world());
  assert.equal(r.won,false);
  assert.equal(check(world(),r).confirmed,0);
  assert.throws(()=>check(world(),{...r,won:true}));
  r.steps[0].after='wrong';
  assert.throws(()=>check(world(),r));
});
import {designs} from '../../scripts/unified/rebinding-scenes.mjs';
import {review} from '../../scripts/unified/rebinding-evaluation.mjs';

test('renaming the meaning of a sign does not change any initial pixel',()=>{
  for(const seed of [0,1,2]){
    const tasks=designs(seed);
    assert(tasks);
    for(const view of views){
      const a=tasks.map(({t})=>board(materialize(t,view,'cyclic').observe(),1));
      assert.equal(new Set(a.map(digest)).size,1);
    }
    const p=tasks[1].t.assignment[0];
    assert(new Set(p.map((v,i)=>(v+p.length-i)%p.length)).size>1);
    assert(tasks[1].t.assignment.every(m=>m.join()===p.join()));
    assert(tasks[2].t.assignment.some(m=>m.join()!==tasks[2].t.assignment[0].join()));
  }
});
test('a reassignment is usable only after the contradictory observation',()=>{
  const task=designs(0)[1];
  const world=materialize(task.t,'one','cyclic');
  const opening=world.observe(),command={d:6,point:[0,0]},after=world.send(command);
  const fake={start:digest(opening.rows),won:false,steps:[{command,after:digest(after.rows),
    binding:[1,0,2],revised:[[1,0,2]]}]};
  assert.throws(()=>review(task,'one',fake),/no credit/);
});
