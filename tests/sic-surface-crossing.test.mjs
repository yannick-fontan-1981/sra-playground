import assert from 'node:assert/strict';
import test from 'node:test';
import { surfaceCrossingReason } from '../src/sic/choice-surface-crossing.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function fixture(goal = false) {
  const at = x => ({floor:'first',cell:[x,3]});
  const ref = n => 'session:epoch:3:revision:'+n+':frame:af2b';
  const evidence = [ref(77),ref(55),ref(56),ref(22),ref(23)];
  const move = {kind:'move',direction:3,focus:at(5),expected:at(5)};
  const probe = {kind:'probe',direction:3,focus:at(6),expected:null};
  const preferred = !goal;
  const facts = {goal,preferred,preferredContext:true,from:at(4),target:at(5),expected:at(5),kind:'move',
    remaining:goal?6:2,route:{length:goal?6:2,steps:[move,probe],goal,preferred},probe,
    model:{floors:{first:{free:['7,3'],gates:{'6,3':2}},second:{gates:{'6,3':3}}}},
    probeChoice:{crossings:4,preferred:1,tied:1,reversals:0},
    preferenceEvidence:[{throughSupport:true,onward:true,refs:evidence.slice(1,3)},
      {throughSupport:false,onward:false,refs:evidence.slice(3)}]};
  return {facts,evidence};
}
const render = (f,e) => {const clause=surfaceCrossingReason(f,e);assert.ok(clause && isReasoningClause(clause));return renderSentence(clause);};
test('approach and probe cite the prior level without converting a revision into an action',()=>{
  const {facts:f,evidence:e}=fixture();
  const why=render(f,e);
  assert.match(why,/Right follows.*row 4, column 7.*1 move remains before.*level 3.*1 of 4 reachable openings matches/);
  assert.doesNotMatch(why,/action 55|earlier crossings|Right tests/);
  const next=render({...f,kind:'probe',remaining:1,from:f.target,target:f.probe.focus,expected:null},e);
  assert.match(next,/Right tests the opening/);
  assert.doesNotMatch(next,/moves? remain/);
});
test('a matching position only supports a proposed connection',()=>{
  const {facts:f,evidence:e}=fixture(true);
  assert.match(render(f,e),/opposite opening at the same position.*unconfirmed connection/);
  f.model.floors.third={gates:{'6,3':3}};
  assert.equal(surfaceCrossingReason(f,e),undefined);
  delete f.model.floors.third;
  f.model.floors.second.gates['6,3']=2;
  assert.equal(surfaceCrossingReason(f,e),undefined);
});
test('incomplete, stale or conflicting evidence cannot justify a preferred approach',()=>{
  for(const mutate of [
    (f,e)=>e.pop(), (f,e)=>e[0]=e[1], f=>f.preferenceEvidence[0].onward=false,
    f=>f.preferenceEvidence.push({...f.preferenceEvidence[0],onward:false}),
    f=>f.preferenceEvidence.push(f.preferenceEvidence[0]), f=>f.probeChoice.preferred++,
    f=>f.model.floors.first.free=[], f=>f.probeChoice.tied++, f=>f.route.steps[0].direction=1,
    f=>f.remaining=1, f=>f.expected={floor:'first',cell:[7,2]},f=>f.probe.expected=f.target]){
    const {facts,evidence}=fixture();mutate(facts,evidence);
    assert.equal(surfaceCrossingReason(facts,evidence),undefined);
  }
});
test('rotating the approach reverses the gate pair and changes the command',()=>{
  const {facts:f,evidence:e}=fixture(true);
  f.from.cell=[6,5];f.target.cell=f.expected.cell=f.route.steps[0].focus.cell=f.route.steps[0].expected.cell=[6,4];
  for(const leg of f.route.steps)leg.direction=0;
  f.model.floors.first.gates['6,3']=1;f.model.floors.second.gates['6,3']=0;
  assert.match(render(f,e),/^Up follows.*opposite opening/);
});
