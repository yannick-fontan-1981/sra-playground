import test from 'node:test';
import assert from 'node:assert/strict';
import {center} from '../../scripts/unified/access-arcade.mjs';
import {apparatus,laws,example} from '../../scripts/unified/paired-surface.mjs';
import {exact} from '../../scripts/unified/paired-surface-examiner.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {demo,tasks} from '../../scripts/unified/paired-surface-draw.mjs';
import {sha} from '../../scripts/unified/continuing-draw.mjs';
import {settings} from '../../scripts/unified/paired-surface-study.mjs';

const commands=[[2,2],[3,2],[4,2],[0,3],[0,4],[5,2],[6,2]];
test('two equal endpoints, same openings and distinct physical continuation in every pose',()=>{
  for(let motion=0;motion<8;motion++){
    const states=new Set();
    for(const law of laws){
      const s={...example(law),motion};
      const engine=apparatus(s);
      const input=engine.observation();
      assert.deepEqual(Object.keys(input).sort(),['frame','menu','remaining']);
      states.add(sha(input));
      const series=[];
      for(const t of commands){
        const choice={d:6,p:center(s,t)};
        series.push(choice);
        const observation=engine.move(choice);
        if(observation.credit){assert.deepEqual(observation,{credit:true});break}
      }
      const visits=[];
      assert.deepEqual(engine.report(),exact(s).check(series,visits));
      assert.equal(visits[2].displaced,law==='two-way'||law==='forward');
      assert.equal(exact(s).labels.reachable,law!=='forward');
      if(law==='two-way'){
        assert(visits[4].displaced);
        assert(engine.report().credit);
      }
    }
    assert.equal(states.size,1);
  }
});
test('K commits a prediction without knowing the law and learns only from a visible transition',async()=>{
  const {createCommon}=await detached('conditioned');
  const observations=new Set(),pre=new Set();
  for(const {spec,view}of tasks(demo()).filter(t=>!t.view)){
    const k=createCommon(settings.model),w=apparatus(spec);
    const image=w.observation();
    const choice=k.consider(image);
    observations.add(sha(image));pre.add(sha(choice));
    assert.deepEqual(k.consider(image),choice);
    assert.equal(view,0);
  }
  assert.equal(observations.size,1);
  assert.equal(pre.size,1);
});
