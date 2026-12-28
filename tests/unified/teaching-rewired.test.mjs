import test from 'node:test';
import assert from 'node:assert/strict';
import {project,recognized,projections} from '../../scripts/hid/strategy-views.mjs';
import {dictionaries} from '../../src/gsa/factors/permutation.mjs';

test('every anonymous relabelling is invertible on partial menus and leaves images, points and host operations alone',async()=>{
  const {answers}=dictionaries(Array.from({length:4},()=>[true,true,true,true]));
  assert.equal(answers.length,24);
  for(const p of answers){
    const mode='keys'+p.map(i=>'abcd'[i]).join('');
    assert(recognized(mode));
    assert(!projections.includes(mode));
    const lookup=[0,...p.map(i=>i+1),5,6,7];
    for(let mask=0;mask<16;mask++){
      const menu=[1,2,3,4].filter(d=>mask&(1<<(d-1))).concat([5,6,7]);
      const frame=[[1,2],[3,4]],frames=[[[5,6],[7,8]],frame];
      const q=project({send:async req=>({frame,frames,availableActionIds:menu,req})},mode);
      const b=await q.send({type:'load'});
      assert.deepEqual(b.availableActionIds.map(i=>lookup[i]).sort(),menu);
      for(const actionId of b.availableActionIds){
        const data=actionId===6?{x:1,y:0}:undefined;
        const result=await q.send({type:'action',actionId,data});
        assert.deepEqual(result.req,{type:'action',actionId:lookup[actionId],data});
        assert.deepEqual(result.frame,frame);
        assert.deepEqual(result.frames,frames);
      }
      for(const type of ['undo','reset'])assert.deepEqual((await q.send({type})).req,{type});
    }
  }
  for(const mode of ['keys','keysabcdx','keysabce','keysaabd','toString']){
    assert(!recognized(mode));
    assert.throws(()=>project({},mode));
  }
});
