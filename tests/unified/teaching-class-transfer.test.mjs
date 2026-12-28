import test from 'node:test';
import assert from 'node:assert/strict';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {bank} from '../../scripts/unified/test-target-classes.mjs';
import {ClassEvidence,validateBank} from '../../src/gsa/factors/target-classes.mjs';
import {supportedAlternative} from '../../src/gsa/factors/comparisons.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('only the anonymous bank changes and its withdrawal retains exactly the same inputs',async()=>{
  const policy='factoredtargetclasses',cut=policy+'withoutclasslessons';
  const get=name=>trainingPacket('counted-'+name,'MIND');
  const [full,removed,reference]=await Promise.all([get(policy),get(cut),get('factoredresidualtests')]);
  assert.deepEqual(full,removed);
  const {classes,...rest}=full[0];
  assert.deepEqual(classes,bank('MIND'));assert.deepEqual([rest],reference);
  assert.deepEqual(agent(configuration(policy),full).classes.models,classes);
  assert(!agent(configuration(cut),removed).classes);
  for(const extra of [{...classes,game:0},{...classes,changed:{...classes.changed,labels:[]}}])
    assert.throws(()=>agent(configuration(cut),[{...rest,classes:extra}]));
});
test('a comparison needs unanimous evidence to pay for changing an experiment',()=>{
  const original={utility:1,values:[.22,.1]};
  const choose=(values,utility=1)=>supportedAlternative([original,{values,utility}],t=>t,.5);
  for(const v of [[.1,.4],[.7,.1],[.9],[.9,.08],[.22,.8]])assert(!choose(v));
  assert(!choose([.4,.5],.9));
  const result=choose([.4,.5],.92);
  assert(result.gain>.17&&result.gain<.19);
  assert(result.increase>result.loss);
});
const stub=belief=>({belief,yes:4,no:4});
const split=(a,b)=>({...stub(.5),test:'equilateral',then:stub(a),else:stub(b)});
const model=(a,b)=>({shape:stub(.5),structure:stub(.5),point:split(a,b),chain:stub(.5)});
const lessons=(reverse=false)=>validateBank({
  preference:model(.1,.9),changed:model(.1,.9),match:reverse?model(.9,.1):model(.1,.9)
});
const scene=scan(['0000000','0100020','0000020','0000000','0000000'].map(t=>[...t].map(Number)));
const plans=scene.objects.map((t,i)=>({command:{d:6,p:t.point},utility:1-.04*i,relation:'responseTo'}));
test('local experience challenges a class prediction but never supplies a teacher label',()=>{
  const [one,two]=plans;
  const support=new ClassEvidence(lessons());
  const propose=()=>support.compare(scene,undefined,plans);
  assert(!propose());
  const first=support.forecast(scene,undefined,one.command.p);
  support.observe(first,false,'first');
  const revision=propose();
  assert.deepEqual(revision.command,two.command);
  assert.equal(revision.classLesson.initial.expected.no,1);
  assert.throws(()=>support.observe(first,false,'duplicate'));
  support.observe(support.forecast(scene,undefined,two.command.p),false,'second');
  support.observe(support.forecast(scene,undefined,one.command.p),true,'third');
  assert(!propose());
});
test('a refusal never encourages an identical retry, a disagreement or displacement of a plan',()=>{
  const [one,two]=plans;
  const compare=(prior,ranked=plans,reverse=false)=>new ClassEvidence(lessons(reverse)).compare(
    scene,{old:scene,command:prior.command,edits:{indices:[]}},ranked);
  assert.deepEqual(compare(one).command,two.command);
  assert(!compare(two));assert(!compare(one,plans,true));
  assert(!compare(one,[{...one,relation:'destination'},two]));
  assert(!compare(one,[one,{...two,relation:'access'}]));
  assert(!compare(one,[one,{...two,utility:.65}]));
});