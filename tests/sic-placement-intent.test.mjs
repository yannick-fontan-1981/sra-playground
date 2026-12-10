import assert from 'node:assert/strict';
import test from 'node:test';
import {placementIntent} from '../src/sic/placement-intent.ts';
import {pressureIntent} from '../src/sic/pressure-intent.ts';

test('colour collisions require a geometric description and a click on the mask',()=>{
  const f={kind:'select',command:'ACTION6',movingIndex:0,targetIndex:1,isTarget:false,
    from:[1,0],to:[1,1],before:[[1,0],[0,1]],stepIndex:0,remainingMoves:2,vacated:[[1,0]],
    route:[[0,[0,1],[[1,1],[0,1]]]],scene:{geometry:{q:4,origin:[1,1]},
      bodies:[{color:0,mask:[[0,0],[1,0]]},{color:1,mask:[[0,0]]}]}};
  const run=x=>placementIntent({facts:f,evidence:['f'],criterion:'masked-pieces.route-vacancy-and-control-test.v1'},
    {id:6,data:{x,y:2}},['#ffffff','#fefefe']);
  assert.match(run(5).reason,/covering 2 cells/); assert.doesNotMatch(run(5).reason,/white/);
  assert.equal(run(1),undefined);
  f.to=[1,2];assert.equal(run(5),undefined);
});
test('a map probe has no implied known landing and a tie cannot claim shortest priority',()=>{
  const site={cell:[1,3],floor:'a'}, route={probe:{focus:site},steps:[{direction:0,focus:site}],probeChoice:{crossings:3,tied:1}};
  const x={criterion:'surfaces.shortest_untested_crossing',evidence:['f'],facts:{route,remaining:1,from:{cell:[1,4]},target:site,kind:'probe'}};
  const show=()=>placementIntent(x,{id:1},[]);
  assert.match(show().reason,/3 approaches/);assert.match(show().expectation,/whether/);
  route.probeChoice.tied=2;assert.equal(show(),undefined);
});
test('a forecast for all openings requires a complete final projection',()=>{
  const x={criterion:'branch-alignment.flow-geometry-and-placement-access.v1',evidence:['b'],
    facts:{step:{command:'ACTION5',untested:['ACTION5']},phase:'launch',untestedControls:1,total:3,final:3}};
  const show=()=>placementIntent(x,{id:5},[]);
  assert.match(show().reason,/all 3 openings/);x.facts.final=2;assert.equal(show(),undefined);
});
test('two linked displacements must reproduce the entire predicted set in order',()=>{
  const motions=[{gate:'3,2',bodies:['2,2','3,2'],delta:[-1,0]}, {gate:'2,2',bodies:['2,2'],delta:[0,-1]}];
  const x={criterion:'circuit.use_gate_displacement',evidence:['f'],facts:{
    before:{actor:'3,3',bodies:['2,2','3,2']},step:{action:{action_ref:'ACTION3'},after:{actor:'2,3',bodies:['1,2','2,1']},
      gateMotion:{actor:'2,3',bodies:['2,2','3,2'],shifts:motions}},marks:[],grid:{phase:[0,0],pitch:1},
    goal:'5,2',effect:{opened:[{at:'4,2'}],closed:motions.map(x=>({at:x.gate}))}}};
  const show=()=>pressureIntent(x,{id:3});
  assert.match(show().reason,/2 pieces left.*Then.*one piece up/);
  motions.reverse();assert.equal(show(),undefined);
});
