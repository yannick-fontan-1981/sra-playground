import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createChoiceEvidenceReading} from '../src/sic/choice-evidence-reading.ts';

const read=createChoiceEvidenceReading();
function sample(criterion:string,facts:Record<string,unknown>,id=4){
  return {command:{id},choice:{criterion,facts,evidence:['old','new']},palette:['#ffcc00','#ffffff'],
    publicBefore:{level:1,frame:[[0]],availableActionIds:[1,2,3,4]}};
}

test('coverage can transfer without exact centring, but needs both observations and an unambiguous subject',()=>{
  const preview={command:'ACTION4',basis:'observed_in_previous_level',peers:[] as string[],
    from:[5,8],indicated:[10,8],witness:{command:'ACTION4',before:'old',after:'new',arrivedBox:[1,2,2,4],arrived:[3,6],indicated:[4,6]}};
  const input=sample('prepared.recheck_witnessed_preview',{preview});
  assert.match(read(input).reason!,/slightly off centre/);
  assert.match(read(input).reason!,/row 5, between columns 3 and 4/);
  preview.peers.push('another');assert.deepEqual(read(input),{});
  preview.peers.pop();preview.witness.indicated=[6,6];assert.deepEqual(read(input),{});
  preview.witness.indicated=[4,6];input.choice.evidence.pop();assert.deepEqual(read(input),{});
});

test('the revised response preserves the actor forecast and names the missed target',()=>{
  const before={actor:[4,8],peer:[8,12]},predicted={actor:[4,8],peer:[8,10]};
  const facts={before,revision:'new',routeGoal:'contact',routeLength:7,rank:{criterion:'contact_breadth_first',depth:6},
    projected:{actor:[4,6],peer:[8,14]},beforePeers:1,afterPeers:1,forecast:{revision:{actorMatched:true,observed:before,predicted}}};
  const row=sample('reactive-target.response-hypotheses-and-contact-prerequisites.v1',facts,1);
  assert.deepEqual(read(row),{});
  const input={...row,projectedPaths:{paths:[[[4,8],[4,6],[6,6],[8,6],[10,6],[10,8],[10,10],[10,12]]] as [number,number][][]}};
  assert.match(read(input).reason!,/at \(10, 12\) in 7 moves/);
  assert.match(read(input).reason!,/at \(8, 12\) instead of \(8, 10\)/);
  assert.match(read(input).reason!,/7 moves/);
  facts.beforePeers=2;assert.deepEqual(read(input),{});
  facts.beforePeers=1;input.command.id=3;assert.deepEqual(read(input),{});
  input.command.id=1;predicted.peer=before.peer;assert.deepEqual(read(input),{});
});

test('the approach uses the last known square, never a predicted landing on an unknown surface',()=>{
  const site=(x:number)=>({floor:'tile',cell:[x,3]});
  const step=(x:number)=>({kind:'move',focus:site(x),expected:site(x),direction:3});
  const probe={kind:'probe',focus:site(5),expected:null,direction:3};
  const facts={kind:'move',from:site(2),target:site(3),expected:site(3),remaining:3,preferred:true,preferredContext:true,
    probeChoice:{crossings:1,tied:1,preferred:1},preferenceEvidence:[{onward:true,throughSupport:true,refs:['old','new']}],
    model:{floors:{tile:{gates:{'5,3':1},free:['3,3','4,3']}},links:{}},
    probe,route:{probe,length:4,steps:[step(2),step(3),step(4),probe]}};
  const input=sample('surfaces.prefer_successful_approach_context',facts);
  assert.match(read(input).reason!,/Approach it from row 4, column 5/);
  facts.probeChoice.crossings=2;assert.deepEqual(read(input),{});
  facts.probeChoice.crossings=1;facts.model.floors.tile.free.pop();assert.deepEqual(read(input),{});
});

test('group openings only by identical rows, with no overlapping centre counted twice',()=>{
  const facts={strategy:'compare_access_to_slot',command:'ACTION4',openingEvidence:'old',slots:4,
    openings:[[2,2,4,4],[6,2,8,4],[2,8,4,10],[6,8,8,10]]};
  const input=sample('cavity-access.measured-stop-or-contrasting-control.v1',facts);
  assert.match(read(input).expectation!,/columns 4 and 8 at rows 4 and 10/);
  facts.openings[2]=facts.openings[0]!;assert.deepEqual(read(input),{});
});

test('the path still needed by the other corner starts at its occupied offset',()=>{
  const facts={variant:'directed',phase:'move',deflecting:true,remainingPieces:1,total:2,projected:1,final:2,moves:3,
    step:{command:'ACTION4',piece:{shape:'turn',from:[2,1],target:[5,1],landing:[3,1]},
      deflection:{obstacle:[5,1],exits:[[4,0],[6,0]]}},positions:[10,26],placements:[13,33],
    model:{width:8,height:8,focused:0,pieces:[{turn:true,offsets:[[0,0]]},{turn:true,offsets:[[1,0],[0,1],[1,1]]}]},
    projection:{deflection:{obstacle:13,exits:[4,6]}}};
  const input=sample('branch-alignment.flow-geometry-and-placement-access.v1',facts);
  assert.match(read(input).reason!,/piece at row 4, column 4 still needs a path to row 5, column 3/);
  facts.projection.deflection.exits.reverse();assert.deepEqual(read(input),{});
});

test('a patrol collision or a missing heading invalidates the compact check',()=>{
  const current={at:[2,3],pursuer:[1,2],fixed:[],patrols:[{position:[1,3],heading:[0,1]},{position:[6,3],heading:[1,0]}]};
  const expected={at:[2,4],pursuer:[1,3],fixed:[],patrols:[{position:[1,4]},{position:[7,3]}]};
  const facts={mechanism:'encounter_route',clearLanding:true,obstacles:2,controls:{ACTION4:[0,1]},
    guardState:{current,expected,learning:false,measuringPatrols:false,input:'ACTION4',to:expected.at}};
  const input=sample('material-route.connected-floor-and-timed-clearance.v1',facts);
  assert.match(read(input).expectation!,/\(4, 2\) to \(5, 2\)/);
  expected.pursuer=expected.at;assert.deepEqual(read(input),{});
  expected.pursuer=[1,3];current.patrols[0]!.heading=[];assert.deepEqual(read(input),{});
});
