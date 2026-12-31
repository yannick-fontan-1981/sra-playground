import assert from 'node:assert/strict';
import test from 'node:test';
import {sharedPremises} from '../../../src/gsa/knowledge/atlas/project-premises.mjs';

const state=(turn=0,agents=[4,7],crates=[6],bridges=[])=>({turn,agents,crates,bridges});
const goal={role:'agents',missing:[8,9]};
const question={site:9,from:4,options:[0,1,2,3],readings:[4,9,4,9],members:[{site:9},{site:7}]};
const project={intent:'expose',path:[1,-2,2,4],
  probeStates:[state(0,[5,7]),state(1,[5,7]),state(1,[5,8],[],[6]),state(1,[5,9],[],[6])],
  readout:[{index:1,sites:[9],from:false,to:true}]};
const observe=(p=project,q=question,n=12)=>sharedPremises({state:state()},goal,p,q,n);
test('Project depends on the selected participant before spending and on reading a later arrival',()=>{
  const prior=structuredClone(project);
  const {windows:[hypothesis,installed],spending}=observe();
  assert.equal(hypothesis.first,4);
  assert.equal(hypothesis.lastBefore,3);
  assert.deepEqual(spending,[{at:3,kind:'crates',units:1,scope:'projected inventory'}]);
  assert.equal(installed.embedded,true);
  assert.equal(installed.observation,2);
  assert.equal(installed.drives,3);
  assert.deepEqual(project,prior);
});

test('A selection that retains the same active role cannot resolve the identity',()=>{
  const q={...question,members:[{site:4}]};
  const o=observe({path:[-1,4],probeStates:[state(),state(0,[3,7])]},q);
  assert.equal(o.windows[0].observation,null);
  assert.equal(o.windows[0].first,2);
  assert(!o.windows[0].embedded);
});

test('Unknown expiry stays distinct from a complete prefix where the role has no use',()=>{
  const {windows}=observe({path:[1],probeStates:[state()]});
  assert.equal(windows[1].first,null);
  assert.equal(windows[1].impact,'outside project');
  assert.equal(observe({path:[1,2]}).windows[1].impact,'unassessed');
  const p=observe({path:Array(39).fill(1),probeStates:Array(39).fill(state())});
  assert.equal(p.horizon,32);
  assert(p.pastHorizon);
  assert.equal(p.windows[1].lastBefore,null);
});

test('A known premise need not generate a new question',()=>{
  const a=observe(project,{...question,options:[0,2]},4);
  assert.equal(a.windows[0].impact,'invariant');
  assert.equal(a.windows[0].free,false);
});
