import test from 'node:test';
import assert from 'node:assert/strict';
import {problems,windows} from '../../scripts/unified/correspondence-silence.mjs';
import {controls,families,count,rivals} from '../../scripts/unified/correspondence-draw.mjs';
import {views,start,frame,change,solved} from '../../scripts/unified/correspondence-world.mjs';
import {signature,verifyRun} from '../../scripts/unified/correspondence-judge.mjs';
import {episode} from '../../scripts/unified/correspondence-episode.mjs';
import {arms,names} from '../../scripts/unified/correspondence-campaign.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';

test('each presentation, condition and model is accounted for before the draw',()=>{
  assert.equal(views.length*names.length*(families.length*count*controls.length+rivals),4312);
  assert.equal(arms.specialist,null);
  assert.equal(arms.local.responseWindow,'local');
  assert.equal(arms.direct.direct,true);
  assert.equal(arms.onehop.terms.oneHop,true);
  assert.equal(arms.rigid.terms.rigid,true);
  assert.equal(arms.unbound.terms.disabled,true);
});
test('test only exposed cases before sealing, with a second host implementation',()=>{
  for(const view of views)for(const spec of Object.values(problems)){
    const q=episode(spec,view,createInquiry,windows.local);
    verifyRun(spec,view,q);
    assert.throws(()=>verifyRun(spec,view,{...q,credit:!q.credit}));
  }
});
test('a new visible configuration cannot be inferred from a law tag',()=>{
  for(const view of views){
    const startImage=frame(start(problems.long),view);
    for(const control of controls){
      const spec={...problems.long,control};
      const w=start(spec),actions=[],quiet=[];
      assert.deepEqual(frame(w,view),startImage);
      for(const d of [1,1,3,3,4,4,2,2,1,3,1,4,2]){
        if(solved(w))break;
        const before=JSON.stringify(frame(w,view));
        actions.push(d);change(w,d,view);
        if(before===JSON.stringify(frame(w,view)))quiet.push(actions.length);
      }
      verifyRun(spec,view,{actions,quiet,credit:solved(w)});
      assert.throws(()=>verifyRun(spec,view,{actions,quiet:[...quiet,100],credit:solved(w)}));
    }
  }
});
test('the overlap key retains equality, orientation of roles and segmentation',()=>{
  const ref=problems.segment;
  const letter=a=>a.map(i=>(i+1)%3);
  const changed={...ref,input:letter(ref.input),output:letter(ref.output),shift:1,
    edges:ref.edges.toReversed().map(([k,u,v])=>[k,letter(u),letter(v)])};
  assert.equal(signature(ref),signature(changed));
  assert.notEqual(signature(ref),signature({...changed,modifies:'examples'}));
  assert.notEqual(signature(ref),signature(problems.base));
});
