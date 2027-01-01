import assert from 'node:assert/strict';
import test from 'node:test';
import {views,start,solved,change,frame,stamp,optimum,conclusions} from '../../scripts/unified/correspondence-world.mjs';
import {calibration,design,arms} from '../../scripts/unified/correspondence-challenge.mjs';
import {population,laws,size,negative,strata} from '../../scripts/unified/correspondence-reserve.mjs';
import {verifyRun} from '../../scripts/unified/correspondence-judge.mjs';

const sample=population(calibration);

test('all five families can be rendered and no initial solution is rewarded',()=>{
  assert.equal(sample.length,size*strata.length+negative);
  assert.equal(Object.keys(arms).length,13);
  const tagged=design(calibration);
  assert(tagged.every(t=>t.old&&t.overlap));
  assert.deepEqual(tagged.map(({family,index,spec})=>({family,index,spec})),sample);
  for(const {spec,family}of sample){
    const w=start(spec);
    assert(!solved(w));
    if(family==='rival')assert.equal(conclusions(w).length,2);
    for(const view of views){
      const image=frame(w,view);
      assert(image.length===64&&image.every(t=>t.length===64));
    }
  }
});

test('the second evaluator covers a changed actuator, saturation, partial delays and a third trial',()=>{
  const commands=[1,1,1,1,1,1,2,2,2,3,1,1,1,4,4,2,2,2,3,3,3,1,1,1];
  for(const {spec,family}of sample.filter(t=>[0,1].includes(t.index))){
    for(const view of views){
      const opening=frame(start(spec),view);
      for(const control of laws(family)){
        const rule={...spec,control},w=start(rule),actions=[],quiet=[];
        assert.deepEqual(frame(w,view),opening);
        for(const d of commands){
          if(solved(w))break;
          const before=JSON.stringify(frame(w,view));
          actions.push(d);
          change(w,d,view);
          if(before===JSON.stringify(frame(w,view)))quiet.push(actions.length);
        }
        verifyRun(rule,view,{actions,quiet,credit:solved(w)});
        assert.throws(()=>verifyRun(rule,view,{actions,quiet,credit:!solved(w)}));
      }
    }
  }
});

test('unseen delay phase is included in the distance search, never in the initial frame',()=>{
  const spec={edges:[[0,[0],[1]],[0,[1],[0]]],input:[0,1],output:[0,0],active:0,control:'long'};
  const s=start(spec),before=frame(s,views[0]),states=new Set([stamp(s)]);
  for(let j=0;j<2;j++){
    change(s,1,views[0]);states.add(stamp(s));
    assert(!solved(s));assert.deepEqual(before,frame(s,views[0]));
  }
  assert.equal(states.size,3);
  change(s,1,views[0]);assert(solved(s));
  assert.equal(optimum(spec).steps,3);
  assert.equal(optimum({...spec,control:'inverse'}).steps,1);
});