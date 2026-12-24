import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogue,experiment,frame,laws,mechanics } from '../../scripts/unified/new-surfaces.mjs';

test('the same observable opening supports four different hypotheses about one intervention',()=>{
  const floor=Array.from({length:5},(_,y)=>Array.from({length:5},(_,x)=>16*(y+1)+x+1)).flat();
  const world={width:7,height:7,scale:5,palette:[0,1,2,3,4,5,6,7],
    floor,start:[33,34,49],goals:[35,51]};
  const observations=[];
  const outcomes=[];
  const pictures=[];
  for(const law of laws){
    const device=experiment(world,law);
    observations.push(device.send({type:'load'}));
    const after=device.send({type:'action',actionId:4});
    const pose=mechanics(world,law)(world.start,4);
    outcomes.push(pose);
    pictures.push(JSON.stringify(after.frame));
    assert.deepEqual(after.frame,frame(world,pose));
    assert.equal(after.state,'NOT_FINISHED');
    assert.throws(()=>device.send({type:'action',actionId:5}));
    device.close();
  }
  for(const view of observations)assert.deepEqual(view,observations[0]);
  assert.equal(new Set(pictures).size,4);
  assert.deepEqual(outcomes,[[34,35,49],[34,36,49],[34,35,50],[34,36,51]]);
});

test('the generator is reproducible and the independent device respects exclusion and barriers',()=>{
  const sample=catalogue('development',4);
  assert.deepEqual(catalogue('development',4),sample);
  for(const {world}of sample){
    assert.equal(world.lengths.length,laws.length);
    assert(world.lengths.every(n=>n>=6&&n<=25));
    assert.notEqual(world.lengths[0],world.lengths[1]);
    assert.notEqual(world.lengths[0],world.lengths[2]);
    for(const law of laws){
      const step=mechanics(world,law);
      const initial=world.start.slice();
      let state=initial;
      for(let i=0;i<400;i++){
        const prior=state.slice();
        const action=1+((i*i+((i/5)|0)+7)%4);
        const next=step(state,action);
        assert.deepEqual(state,prior);
        assert.equal(new Set(next).size,3);
        assert(next.every(p=>world.floor.includes(p)));
        assert(next[1]<next[2]);
        state=next;
      }
      assert.deepEqual(initial,world.start);
    }
  }
});
