import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlanLinks} from '../src/sic/plan-links.ts';

function scene(mirror=false) {
  const [floor,rim,ink]=mirror?[1,4,3]:[5,8,6];
  const board=Array.from({length:12},()=>Array(15).fill(floor));
  function tile(x,y,t){t.forEach((z,i)=>{board[y+Math.floor(i/3)][x+i%3]=z})}
  const [start,middle,mark,gate]=mirror?[12,9,6,0]:[0,3,6,12];
  const y=mirror?9:3,dir=mirror?'Left':'Right',id=mirror?3:4;
  tile(gate,0,[rim,ink,rim,floor,floor,ink,rim,ink,rim]);
  tile(mark,y,[floor,rim,floor,rim,ink,rim,floor,rim,floor]);
  const pose=(x,closed=false)=>({actor:x+','+y,bodies:[],closed:[closed]});
  const step=(x,closed=false)=>({after:pose(x,closed),action:{action_ref:'ACTION'+id}});
  return {command:{id},choice:{criterion:'circuit.reach_gate_or_pull_stance',evidence:['captured'],facts:{
    before:pose(start),step:step(middle),nextBefore:pose(middle),next:step(mark,true),
    grid:{phase:[0,0],pitch:3},marks:[mark+','+y],index:0,segmentRemaining:1,effect:{opened:[],closed:[]},goal:'3,0'}},
    publicBefore:{frame:board,level:1},publicAfter:{frame:[]},
    receipt:{decision:{steps:[{action:dir},{action:dir}]}}};
}
for(const mirrored of [false,true])test('a future press is conditional, even with a changed command and palette '+mirrored,()=>{
  const x=scene(mirrored);
  const why=createPlanLinks()(x).reason;
  assert.match(why,mirrored?/If Left presses the control at row 4, column 3/:/If Right presses the control at row 2, column 3/);
  assert.match(why,/should close/);
  x.publicAfter.frame=[['unrelated']];
  assert.equal(createPlanLinks()(x).reason,why);
});
test('a conflicting forecast, hidden control, ambiguous rim or missing link prevents a claim',()=>{
  for(const mutate of [
    x=>{x.choice.facts.next.after.closed=[false]},
    x=>{x.publicBefore.frame[4][7]=9},
    x=>{x.publicBefore.frame[1][14]=5},
    x=>{x.choice.facts.marks.push('6,3')},
    x=>{x.receipt.decision.steps.pop()},
    x=>{x.choice.evidence=[]}
  ]){
    const x=scene();mutate(x);assert.deepEqual(createPlanLinks()(x),{});
  }
});
test('projecting a replay onto a shared landing does not establish an independent visible piece',()=>{
  const x={choice:{criterion:'replay.approach_linked_contact',evidence:['r'],facts:{
    kind:'legacy',intention:'move',remaining:1,input:'ACTION4',current:[1,1],expected:[4,1],controls:{ACTION4:[3,0]},
    legacyPeer:[4,1],destination:[7,1],receiver:[7,1],node:{position:[4,7]},route:[],replayTick:2}},command:{id:4}};
  const result=createPlanLinks()(x);
  assert.match(result.expectation,/single outline/);
  assert.equal(result.result,undefined);
  x.choice.facts.controls.ACTION4=[-3,0];
  assert.deepEqual(createPlanLinks()(x),{});
});
test('the opening frame and the settled board answer different questions',()=>{
  const frame=[[0,0,0],[0,0,0]];
  const x={choice:{criterion:'prepared.comparison_confirmControl',facts:{phase:'confirmControl',expected:'still',refs:[1],b:'ACTION2'},evidence:['r']},
    command:{id:2},publicBefore:{frame,availableActionIds:[2]},publicAfter:{frame,frames:[[[1,0,2],[1,0,0]],frame],availableActionIds:[2]}};
  assert.match(createPlanLinks()(x).result,/2 connected pixels.*temporary/);
  x.publicAfter.availableActionIds.push(3);
  assert.deepEqual(createPlanLinks()(x),{});
});
test('a retained patch is not a proof of arrival or disappearance when tracking fails',()=>{
  const a=[[0,0,0,0,0,0],[0,3,3,0,6,0],[0,0,0,0,0,0]];
  const b=structuredClone(a);b[0][1]=3;
  const preview={from:[3,2],indicated:[8,2],peers:[],command:'ACTION1'};
  const observationFacts={status:'unobserved',actual:null,from:preview.from,indicated:preview.indicated,afterRef:'post'};
  const x={command:{id:1},choice:{criterion:'prepared.recheck_witnessed_preview',evidence:['prior'],
    facts:{preview,rule:'subject_reaches_visible_indicator'}},receipt:{nativeCheck:{observationRef:'post',observationFacts}},
    publicBefore:{frame:a},publicAfter:{frame:b}};
  const observed=createPlanLinks()(x);
  assert.match(observed.result,/All 2 pixels/);
  assert.match(observed.result,/arrival at the marker remains unconfirmed/);
  assert.doesNotMatch(observed.result,/disappear/);
  b[1][4]=0;
  assert.equal(createPlanLinks()(x).result,undefined);
  assert.equal(createPlanLinks()(x).expectation,observed.expectation);
});
