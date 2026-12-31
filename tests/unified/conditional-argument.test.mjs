import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {createBindingReader} from '../../src/gsa/knowledge/atlas/conditional-argument.mjs';

const origin=[5,7],other=[21,7];
const cmd=p=>({d:6,p});
function plate(mark=false,copy=false,broken=false){
  const grid=Array.from({length:16},()=>Array(28).fill(0));
  grid[7][5]=2;grid[7][21]=6;
  for(const x of [5,13].slice(0,Number(mark)+Number(copy))){
    for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)
      if(Math.max(Math.abs(dx),Math.abs(dy))===2&&!(broken&&dx===0&&dy===2))
        grid[7+dy][x+dx]=8;
  }
  return grid;
}
const view=(frame,remaining)=>({frame,remaining,menu:[6],credit:false});
const channel=options=>new PublicLearner(createBindingReader(options));

function first(reader,after=plate(true),before=plate(),t=8){
  assert.equal(reader.consider(view(before,t)),undefined);
  reader.commit(cmd(origin));
  return reader.receive(view(after,t-1));
}

test('a cue is derived from two frames before the second address is known',()=>{
  const states=[],api=channel({trace:t=>states.push(t)});
  const a=first(api);
  assert.deepEqual(a.holder.frame,[3,5,7,9]);
  assert.equal(a.holder.tone,2);
  api.consider(view(plate(true),7));
  assert.deepEqual(states.at(-1).prepared.holder,a.holder);
  const event=api.commit(cmd(other));
  assert.deepEqual(event.forecast.to,other);
  assert.equal(event.forecast.carried,2);
  assert.equal(event.forecast.origin,undefined);
  const frame=plate();frame[7][5]=6;frame[7][21]=2;
  const ret=api.receive(view(frame,6));
  assert.equal(ret.result.counts.exchanged,1);
  assert.equal(ret.result.restored,16);
  first(api,plate(true),plate(),5);
  api.consider(view(plate(true),4));
  const anticipated=api.commit(cmd(other));
  assert.equal(anticipated.forecast.origin,6);
  const reply=api.receive(view(plate(),3));
  assert.equal(reply.result.applied,false);
  assert.equal(reply.result.counts.refused,1);
});

test('a permanent outline, an open arc, duplicates and an ambiguous centre do not suffice',()=>{
  assert.equal(first(channel(),plate(true),plate(true)).holder,undefined);
  assert.equal(first(channel(),plate(true,false,true)).holder,undefined);
  assert.equal(first(channel(),plate(true,true)).holder,undefined);
  assert(first(channel({allowMany:true}),plate(true,true)).holder);
  const changed=plate(true);
  changed[7][5]=4;
  assert.equal(first(channel(),changed).holder,undefined);
  assert.equal(first(channel({anyChange:true}),changed).holder.tone,4);
  assert.equal(first(channel({withdraw:['world.shapes.hollow']})).holder,undefined);
});

test('a terminal credit carries no pixel evidence, a restoration resets the binding',()=>{
  for(const host of ['reset','undo','credit']){
    const api=channel();
    first(api);
    api.consider(view(plate(true),7));
    if(host==='credit'){
      api.commit(cmd(other));
      assert.equal(api.receive({credit:true}).result,undefined);
    }else api.restore(host);
    api.consider(view(plate(true),6));
    assert.equal(api.commit(cmd(other)).forecast,undefined);
  }
});

test('a forecast must be grounded in the observation returned, with two distinct addresses',()=>{
  for(const [image,left,p]of [[plate(),7,other],[plate(true),6,other],[plate(true),7,origin]]){
    const api=channel();
    first(api);
    api.consider(view(image,left));
    assert.equal(api.commit(cmd(p)).forecast,undefined);
  }
});
