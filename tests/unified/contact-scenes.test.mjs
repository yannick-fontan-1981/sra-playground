import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/harness.mjs';
import {laws,views,controls,budget,compose,materialize,move,distance,done} from '../../scripts/unified/contact-scenes.mjs';
import {review} from '../../scripts/unified/contact-evaluation.mjs';

test('three different directions of contact and a blocked transmission',()=>{
  const s={actor:12,items:[11,13]},scene={wall:24};
  assert.deepEqual(move(scene,'ahead',s,4),{actor:13,items:[11,14]});
  assert.deepEqual(move(scene,'ahead',{actor:12,items:[1,13]},4),{actor:13,items:[1,14]});
  assert.deepEqual(move(scene,'behind',{actor:12,items:[1,11]},4),{actor:13,items:[1,12]});
  assert.deepEqual(move(scene,'flank',{actor:12,items:[1,7]},4),{actor:13,items:[1,8]});
  assert.deepEqual(move({wall:14},'ahead',s,4),s);
  assert.deepEqual(move(scene,'behind',s,4),s);
  assert.deepEqual(move(scene,'flank',s,4),s);
});

test('the first public view conceals the law and both returns consume budget',()=>{
  for(const seed of [0,1,2])for(const view of views){
    const scene=compose(seed);
    const first=materialize(scene,laws[0],view).observe();
    assert.equal(first.rows.length,64);
    for(const law of laws){
      const world=materialize(scene,law,view);
      assert.deepEqual(world.observe(),first);
      world.send({d:1});
      assert.deepEqual(world.send({d:'undo'}),{...first,left:budget-2});
      world.send({d:2});
      assert.deepEqual(world.send({d:'reset'}),{...first,left:budget-4});
      assert.throws(()=>world.send({d:'undo'}));
      assert.throws(()=>world.send({d:6}));
    }
  }
});

// Look up the shortest solution with an explicit state tuple, independently
// of the packed state key used to accept or reject candidate layouts.
test('winning traces cost the declared distance and replay detects an altered frame',()=>{
  const s=compose(0);
  for(const [j,law]of laws.entries()){
    const cell={law,view:'small'};
    const initial=materialize(s,law,cell.view).observe();
    const fringe=[{at:s.start,actions:[]}],closed=new Set([JSON.stringify(s.start)]);
    let answer;
    for(const {at,actions}of fringe){
      if(done(s,at)){answer=actions;break}
      for(const d of controls){
        const t=move(s,law,at,d),k=JSON.stringify(t);
        if(closed.has(k))continue;
        closed.add(k);fringe.push({at:t,actions:[...actions,d]});
      }
    }
    assert.equal(answer.length,s.lengths[j]);
    assert.equal(distance(s,law,answer.length-1),Infinity);
    const w=materialize(s,law,cell.view);
    const result={start:digest(initial.rows),won:true,events:answer.map(d=>({command:{d},after:digest(w.send({d}).rows)}))};
    assert(w.observe().won);
    assert(review(s,cell,result).contacts>=2);
    assert.throws(()=>w.send({d:1}));
    result.events[0].after='bad';
    assert.throws(()=>review(s,cell,result));
  }
});
