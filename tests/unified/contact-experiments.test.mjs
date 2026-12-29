import assert from 'node:assert/strict';
import test from 'node:test';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {situation} from '../../scripts/unified/translation-lab.mjs';
import {trial} from '../../scripts/unified/contact-experiment-lab.mjs';

test('one failed question can legitimately authorize the next experiment',()=>{
  const t={shape:3,signal:'ambiguous',layout:1};
  const locked=trial(t,{reconsider:false}),r=trial(t,{});
  assert.equal(locked.wins,0);assert.equal(r.wins,1);
  assert.ok(r.revised>0&&r.issued>1&&r.cost<locked.cost);
  assert.equal(r.rejections,r.revised);
  assert.equal(r.surprises,0);
});
test('a stationary recipient with a remote change is not recorded as an unconditional refusal',()=>{
  const w=situation({signal:'ambiguous'}),pilot=new ContactExperiments();
  pilot.observe(w.initial,w.scene,{d:w.start},false);
  let s=w.scene;
  for(let i=0;i<15;i++){
    const t=pilot.propose(s,[1,2,3,4],30-i);
    const {image}=w.advance(t.command.d);
    if(t.contact){
      const rows=image.rows.map(v=>v.slice());
      rows[0][0]=11;
      pilot.observe(s,scan(rows),t.command,false,t);
      assert.equal(pilot.counts.mixed,1);
      assert.equal(pilot.counts.rejected,0);
      assert.ok(!pilot.failed.has(t.subject));
      return;
    }
    pilot.observe(s,image,t.command,false,t);
    s=image;
  }
  assert.fail('the test did not reach an experiment');
});
test('a first credit can teach a role when another method chose the command',()=>{
  const w=situation({layout:1,shape:2}),pilot=new ContactExperiments();
  pilot.observe(w.initial,w.scene,{d:w.start},false);
  let s=w.scene;
  for(let i=0;i<30;i++){
    const t=pilot.propose(s,[1,2,3,4],30-i);
    const {image,credit}=w.advance(t.command.d);
    pilot.observe(s,image,t.command,credit);
    if(credit)break;
    s=image;
  }
  assert.equal(pilot.counts.direct,1);
  assert.equal(pilot.counts.credited,0);
  assert.equal(pilot.counts.selected,0);
  assert.equal(pilot.examples.length,1);
  pilot.boundary();
  assert.equal(pilot.grammar.rules.length,0);
  assert.equal(pilot.examples.length,1);
  assert.deepEqual(configuration('factoredcontactexperimentswithoutcontactexperiments'),configuration('factoredchoiceprior'));
});
