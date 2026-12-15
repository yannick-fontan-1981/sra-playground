import test from 'node:test';
import assert from 'node:assert/strict';
import { episodes } from '../src/sic/algebra/episodes.ts';
import { linkContext, temporalFields } from '../src/sic/algebra/context.ts';
import { induce, predict } from '../src/sic/algebra/conditions.ts';
import { chooseExperiment, projectConditions, reviewExperiment } from '../src/sic/algebra/experiment.ts';
import type { Trial } from '../src/sic/algebra/contrasts.ts';

const links = [{control:'A',source:'x'},{control:'B',source:'x'}];
const split = [links[0]!,{control:'B',source:'y'}];
const scope = 'test/1';
const domain = {scope,role:'read',command:'click'};
const range = {scope,entry:0,asOf:2};
const view = linkContext(links,'A')!;
const changed = linkContext(split,'B')!;
function trial(revision:number, outcome?:boolean):Trial {
  return {...domain,revision,source:String(revision),before:view.identity,outcome};
}

test('shared targets use relational identity and ignore enumeration order',()=>{
  assert.ok(view.shared);
  assert.equal(changed.shared,false);
  assert.deepEqual(linkContext([...links].reverse(),'A'),view);
  assert.equal(linkContext(links,'C'),undefined);
  assert.equal(linkContext([...links,split[1]!],'B'),undefined);
  assert.ok(linkContext([{control:'p',source:'q'},{control:'s',source:'q'}],'s')!.shared);
});

test('only accessible history supports a temporal feature',()=>{
  const a = trial(1,false), b = trial(2,true);
  const before = temporalFields(episodes([a,b]),range,changed.identity);
  assert.deepEqual(before.values,{seenControl:false,seenTarget:false,valueSeen:true,linkChanged:true});
  assert.deepEqual(before.sources.linkChanged,['2']);
  assert.deepEqual(before.sources.seenTarget,['1','2']);
  const noise = {...trial(3,true),before:changed.identity};
  const recall = episodes([noise,{...noise,revision:1,scope:'other'},a,b,a]);
  assert.deepEqual(temporalFields(recall,range,changed.identity),before);
  assert.deepEqual(temporalFields(recall,{...range,entry:2},changed.identity).values,
    {seenControl:false,seenTarget:false,valueSeen:false,linkChanged:false});
});

test('gaps and unreadable effects never count as negative witnesses',()=>{
  const past = episodes([trial(1,false)]);
  assert.deepEqual(temporalFields(past,range,changed.identity).values,{});
  assert.equal(temporalFields(past,range,view.identity).values.seenTarget,true);
  const unread = temporalFields(episodes([trial(1,false),trial(2)]),range,changed.identity);
  assert.equal(unread.values.valueSeen,undefined);
  assert.equal(unread.values.linkChanged,true);
  assert.throws(()=>temporalFields(past,{...range,entry:3},view.identity));
});

test('a changed link and an already used control can be separated by a new observation',()=>{
  const samples = [trial(1,false),trial(2,true),trial(3,true)].map((t,i)=>({
    ...t,before:{linkChanged:i>0,seenControl:i===1},
  }));
  const fit = (asOf:number) => {
    const result = induce(episodes(samples),{...domain,asOf},{pairs:28,nodes:16,maxFeatures:2,maxColumns:4});
    assert.equal(result.status,'complete');
    return result.models;
  };
  const probe = {linkChanged:true,seenControl:false};
  assert.equal(predict(fit(2),probe).status,'different');
  const models = fit(2);
  const q = {source:'before', goal:'read', available:['A','B'], remaining:1,
    models:models.map((_,i)=>i), common:{wins:1,cost:0}};
  const offer = (action:string,before:Trial['before']) => ({
    projection:projectConditions(q,models,action,before,Number),wins:2,cost:2,
  });
  const same = offer('A',{linkChanged:true,seenControl:true});
  assert.equal(chooseExperiment(q,[same,offer('B',{seenControl:false})]),undefined);
  const plan = chooseExperiment(q,[same,offer('B',probe)])!;
  assert.equal(plan.input,'B');
  const result = reviewExperiment(plan,{source:q.source,subject:q.goal,input:'B',
    after:samples[2]!.source,reading:[Number(samples[2]!.outcome)]});
  assert.ok(result?.unique);
  assert.deepEqual(models[Number(result.unique)]!.keys,['linkChanged']);
  assert.deepEqual(fit(3).map(m=>m.keys),[['linkChanged']]);
  assert.equal(predict(fit(3),probe).outcome,true);
});
