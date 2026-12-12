import test from 'node:test';
import assert from 'node:assert/strict';
import {createObligationReading} from '../src/sic/obligation-reading.ts';
import {projectRecordedEffects} from '../src/sic/recorded-replay-access.ts';

const read=createObligationReading();
function approach(id=4,x=1){
  const input='ACTION'+id,alt=id===4?'ACTION3':'ACTION1',current=[x,1],expected=[x+2,1],destination=[x+4,1];
  const contactChoice={reachable:1,moves:2};
  const history={path:[current],paths:[{path:[[x,4],expected],contact:expected,changed:[],evidence:[]}],
    route:[{input,position:expected},{input,position:destination}],vectors:{[input]:[2,0]},contactChoice,
    scene:{nodes:[],goal:destination,body:{floor:0,mask:[[0,0]],size:[1,1],start:current}}};
  return {command:{id},choice:{criterion:'replay.only_reachable_contact',evidence:['before'],
    facts:{input,current,expected,intention:'move',kind:'recorded',remaining:2,replayTick:1,retained:false,
      node:{position:destination,peer_support:[[x,9]]},destination,history,contactChoice,firstMove:{tested:[alt],first:alt,moves:4},
      projection:projectRecordedEffects(history,expected),recordedCount:1}}};
}
test('the first-move comparison and projected overlap use only the plan',()=>{
  for(const x of [approach(),approach(2,4)]){
    Object.defineProperty(x,'publicAfter',{get(){throw new Error('future return');}});
    const {reason}=read(x);
    assert.match(reason,/2 moves versus 4/);
    assert.match(reason,/may overlap/);
    assert.match(reason,/On contact, watch/);
  }
});
test('a tied alternative, conflicting projection or an untested route cannot justify this comparison',()=>{
  for(const edit of [f=>f.firstMove.moves=2,f=>f.firstMove.tested=[],f=>f.projection.peers=[],f=>f.contactChoice.reachable=2]){
    const x=approach();edit(x.choice.facts);assert.deepEqual(read(x),{});
  }
});
function openings(){
  const comparison={probe:'ACTION1',alternative:'ACTION2',nearestAlternatives:[{action:'ACTION2',returns:0,deferred:false}],
    witnessedReturns:0,alternativeReturns:0,criterion:'encounter_order'};
  return {command:{id:1},publicBefore:{frame:Array.from({length:12},()=>Array(9).fill(0))},
    choice:{criterion:'cavity-access.measured-stop-or-contrasting-control.v1',evidence:['shape'],
      facts:{strategy:'compare_access_to_slot',command:comparison.probe,openingEvidence:'shape',slots:3,
        openings:[[4,1,5,2],[4,4,5,5],[4,7,5,8]],frontier:{comparison,depth:0}}}};
}
test('an aligned set of openings is compressed only for a verified comparison and a regular series',()=>{
  const x=openings();
  assert.match(read(x).reason,/3 openings down column 5, from row 2 to row 8/);
  assert.match(read(x).reason,/test order puts Up first/);
  x.choice.facts.openings[1][0]++;
  assert.deepEqual(read(x),{});
  const y=openings();y.choice.evidence=[];assert.deepEqual(read(y),{});
  const z=openings();z.choice.facts.frontier.comparison.nearestAlternatives[0].deferred=true;
  assert.deepEqual(read(z),{});
});
function returnSample(){
  const frame=Array.from({length:8},()=>Array(9).fill(0));
  const after=structuredClone(frame);
  after[6][5]=1;after[6][6]=1;
  const data={x:1,y:1};
  return {command:{id:6,data},choice:{criterion:'panel.test_panel_control',evidence:['before'],
    facts:{phase:'test_panel_control',command:{action_ref:'ACTION6',data},target:[0,0,2,2]}},
    publicBefore:{level:1,frame},publicAfter:{level:1,frame:after,frames:[after]},
    receipt:{nativeCheck:{reason:'input_changed_playing_surface'}}};
}
test('distant changes without a local change leave the role of the control open',()=>{
  const x=returnSample();
  assert.match(read(x).result,/2 pixels changed .*row 7, column 6 .*row 7, column 7/);
  assert.match(read(x).result,/role open/);
  x.publicAfter.frame[1][1]=1;assert.deepEqual(read(x),{});
  const y=returnSample();y.publicAfter.frames=[y.publicBefore.frame];assert.deepEqual(read(y),{});
});
test('loss of tracking is neither disappearance nor arrival',()=>{
  const x=returnSample();
  for(const rows of [x.publicBefore.frame,x.publicAfter.frame])rows[1][1]=rows[1][2]=2;
  x.publicBefore.frame[6][5]=x.publicBefore.frame[6][6]=3;
  x.palette=['#000000','#ffffff','#ff0000','#999999'];
  x.command={id:2};
  const from=[3,2],indicated=[11,12];
  x.choice={criterion:'prepared.recheck_witnessed_preview',evidence:['before'],
    facts:{phase:'witnessedPreview',preview:{from,indicated,peers:[],command:'ACTION2'}}};
  x.receipt.nativeCheck={reason:'measure_prepared_return',experimentVerdict:'undecided',observationRef:'end',
    observationFacts:{schema:'sic.preview-return.v1',beforeRef:'before',afterRef:'end',from,indicated,peers:0,status:'unobserved',actual:null}};
  assert.match(read(x).result,/cannot confirm arrival/);
  assert.doesNotMatch(read(x).result,/disappear/);
  x.receipt.nativeCheck.observationFacts.actual=indicated;
  assert.deepEqual(read(x),{});
});
