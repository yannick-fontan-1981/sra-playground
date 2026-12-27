import test from 'node:test';
import assert from 'node:assert/strict';
import {LinkedReserves,bind,evidenceFor} from '../../src/gsa/factors/glyph-linking.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {observations,parse} from '../../scripts/unified/glyph-forks.mjs';
import {table,dye} from '../../scripts/unified/glyph-dyes.mjs';
import {compact} from '../../scripts/unified/glyph-compact.mjs';
import {decode} from '../../scripts/unified/distill-records.mjs';

const data=read(observations);
const packet=id=>({frame:decode(data.states[id].visible,data.states[id].width),
  availableActionIds:data.states[id].menu});
const first=data.rows[0].before;
const opening=packet(first),palettes=table(opening);
const opts={enabled:true,morphology:true,grammar:true,experiments:true,unitCue:true,
  covariation:true,discrimination:true,argumentOrder:true,separate:true};
function experiment({setup=palettes[0],stableOnly=true,attached=false,forceInquiry=false}={}){
  const agent=new LinkedReserves({...opts,stableOnly,forceInquiry});
  const history=[],filter=dye(setup);
  let at=first;
  function observe(id){
    const input=packet(id);
    const displayed=filter.render(attached?compact(input):input);
    assert.deepEqual(Object.keys(displayed),Object.keys(input));
    return scan(displayed.frame);
  }
  function step(use=setup){
    const s=use===setup?observe(at):scan(dye(use).render(packet(at)).frame);
    const plan=agent.propose(s,packet(at).availableActionIds,100-history.length);
    const row=data.rows.find(t=>t.before===at&&t.action===plan.command.d);
    const prior=digest(plan.proof);
    const credit=data.states[row.after].completed>data.states[at].completed;
    const changed=use!==setup,view=changed?dye(use):filter;
    const film=stableOnly?undefined:row.film.map(f=>view.pixels(decode(f,data.states[at].width),parse(data.states[at])));
    const next=changed?scan(view.render(packet(row.after)).frame):observe(row.after);
    const reply=agent.observe(s,next,plan.command,credit,plan,film);
    assert.equal(digest(plan.proof),prior);
    if(credit)agent.boundary();
    history.push({plan,reply,credit});
    at=row.after;
    return history.at(-1);
  }
  return {step,agent,history};
}
test('a provisional alphabet does not recolor the quantities or inject their identities',()=>{
  const g=parse(data.states[first]);
  for(const setup of palettes){
    const q=dye(setup).render(opening);
    assert.notEqual(q.frame,opening.frame);
    const sensed=decant(scan(q.frame),q.availableActionIds,true,true);
    assert.deepEqual(sensed.meters,g.meters);
    assert.deepEqual(sensed.values,g.values);
    assert.deepEqual([...sensed.colors.keys()].toSorted(),setup.labels.toSorted());
    assert.equal(bind(sensed,[[setup.labels[0],setup.actual[0]]]),undefined);
    assert.equal(bind(sensed,setup.labels.map(a=>[a,setup.actual[0]])),undefined);
    const recovered=bind(sensed,setup.labels.map((a,i)=>[a,setup.actual[i]]));
    assert.deepEqual(recovered.choices,g.choices);
    assert.deepEqual(recovered.stock,g.stock);
    assert.deepEqual(evidenceFor(sensed,0,undefined,undefined,1),[]);
  }
});
test('a recurring property and a signed magnitude can be predicted before a unique address',()=>{
  for(const setup of [palettes[0],palettes[1],palettes.at(-1)]){
    const {step}=experiment({setup});
    const first=step();
    const {before,after}=first.reply.binding;
    assert.equal(before,6);
    assert.equal(after,6);
    assert(!first.plan.projection);
    const second=step();
    assert(second.credit);
    assert(!second.reply.binding);
    const third=step(),question=third.plan.proof.correspondence.options;
    assert(!third.plan.projection);
    assert.equal(question.outcomes,6);
    assert.equal(question.common.length,1);
    const [novel]=question.common;
    assert.deepEqual(novel.effect,[-6]);
    assert.equal(novel.kept,true);
    const check=third.reply.binding;
    assert(check.matched);
    assert.deepEqual(new Map(check.links),new Map(setup.labels.map((k,i)=>[k,setup.actual[i]])));
    assert.equal(check.checked.among.length,1);
    assert.equal(check.checked.identity,setup.kind==='unrelated'?undefined:setup.kind==='ordinary');
    assert(check.checked.common[0].effect&&check.checked.common[0].retained);
    assert(check.reanalyzed===1);
  }
});
test('an alternative opening identifies the repeated source class without an animation',()=>{
  const {step}=experiment({setup:palettes.at(-1),forceInquiry:true});
  const {reply,plan}=step();
  assert.equal(reply.binding.after,2);
  const {selection,correspondence:{experiments}}=plan.proof;
  assert.equal(experiments[selection].partitions,3);
  assert.equal(experiments[1-selection].partitions,1);
});
test('the writing unit and an independent palette can be learned on the same evidence',()=>{
  const {step}=experiment({setup:palettes.at(-1),attached:true});
  const trial=step();
  assert(trial.reply.binding.units);
  assert(!trial.reply.binding.matched);
  step();
  const third=step();
  assert(third.reply.binding.matched);
  assert.equal(third.reply.binding.reanalyzed,1);
  assert(step().plan.proof.used.some(t=>t.origin));
});
test('a public stream resolves individual sources before any next action',()=>{
  const {step}=experiment({setup:palettes.at(-1),stableOnly:false});
  const first=step();
  assert.equal(first.plan.projection,undefined);
  assert.equal(first.reply.binding.after,1);
  assert.equal(first.reply.binding.observations.length,3);
  assert(first.reply.binding.observations.every(t=>Number.isInteger(t.source.index)));
  assert(step().plan.projection);
});
test('a change of association can be revoked using new pulses without mixing two dictionaries',()=>{
  const {step}=experiment({stableOnly:false});
  const first=step();
  assert(first.reply.binding.matched);
  const old=first.reply.binding.links;
  const shifted=palettes[4];
  const second=step(shifted);
  assert.deepEqual(second.reply.binding?.withdrawn,old);
  const next=second.reply.binding.links??step(shifted).reply.binding?.links;
  assert(next);
  assert.deepEqual(new Map(next),new Map(shifted.labels.map((k,i)=>[k,shifted.actual[i]])));
});
