import assert from 'node:assert/strict';
import test from 'node:test';
import {createEvidenceScopeReading} from '../src/sic/evidence-scope-reading.ts';

const copy=x=>structuredClone(x);
const palette=['#FFFFFF','#000000','#1E93FF','#008000'];
function trialSeries({color=0,changed=2,y=2,offset=0}={}){
  const grid=()=>Array.from({length:12},()=>Array(24).fill(color));
  const shape=l=>({command:{action_ref:'ACTION6',data:{x:l+1,y:y+1}},box:[l,y,l+2,y+2],
    shape:{area:3,color},repeated:false,marker:false});
  const first=shape(1+offset),second=shape(7+offset),third=shape(13+offset);
  const action=s=>'ACTION6:'+s.command.data.x+','+s.command.data.y;
  const board=frame=>({level:1,frame,availableActionIds:[5,6]});
  const a0=grid(),a1=copy(a0);a1[0][0]=changed;
  const lead={sequence:1,palette,command:{id:5},choice:{criterion:'input.encounter_order.input_order',evidence:['obs'],
    facts:{comparison:{probe:'ACTION5',alternative:action(first),alternativeReturns:0},peer:first}},
    publicBefore:board(a0),publicAfter:{...board(a1),frames:[a1]}};
  const make=(n,target,peer,before,previous)=>{
    const after=copy(before),l=target.box[0];
    after[y][l]=changed;after[y+2][l+2]=changed;
    after[n][22]=changed;after[n][23]=changed;
    return {sequence:n,palette,command:{id:6,data:target.command.data},
      choice:{criterion:'input.encounter_order.input_order',evidence:['obs'],facts:{target,peer,depth:0,
        previousChange:{action:previous,evidence:'obs'},comparison:{probe:action(target),alternative:action(peer),
          criterion:'encounter_order',witnessedReturns:0,alternativeReturns:0,
          nearestAlternatives:[{action:action(peer),returns:0,deferred:false}]}}},
      publicBefore:board(before),publicAfter:{...board(after),frames:[after]}};
  };
  const firstTrial=make(2,first,second,a1,'ACTION5');
  return [lead,firstTrial,make(3,second,third,firstTrial.publicAfter.frame,action(first))];
}
function read(rows){const reader=createEvidenceScopeReading();let out;for(const x of rows)out=reader(x);return out;}

test('spatial repetition requires matching changed coordinates and colors, not just totals',()=>{
  const rows=trialSeries(),out=read(rows);
  assert.match(out.result,/changed positions and colors repeat the pattern/);
  assert.match(out.result,/2 from white to blue/);
  assert.match(out.result,/does not establish that the click controls/);
  assert.deepEqual(Object.keys(out),['result']);
});
for(const options of [{color:1,changed:3,y:5,offset:1},{color:3,changed:0,y:7,offset:2}])
  test('the spatial comparison transfers to different colors and box positions '+JSON.stringify(options),()=>{
    const out=read(trialSeries(options));assert.match(out.result,/changed positions and colors repeat/);
  });
test('equal counts at different relative positions cannot establish the spatial match',()=>{
  const rows=trialSeries(),last=rows.at(-1),[l,t]=last.choice.facts.target.box;
  last.publicAfter.frame[t][l]=0;last.publicAfter.frame[t][l+1]=2;
  assert.deepEqual(read(rows),{});
});
test('an ambiguous comparison or contradictory observation cannot establish the match',()=>{
  const changes=[
    rows=>rows[2].choice.facts.comparison.nearestAlternatives.push(copy(rows[2].choice.facts.comparison.nearestAlternatives[0])),
    rows=>rows[2].publicAfter.frame[3][8]=2,
    rows=>{rows[2].publicBefore.frame=copy(rows[2].publicBefore.frame);rows[2].publicBefore.frame[0][1]=3;},
    rows=>rows[2].choice.evidence=[],
    rows=>rows[2].publicAfter.frames=[],
    rows=>rows[2].sequence++,
    rows=>rows[2].publicAfter.level++,
    rows=>rows[2].choice.facts.target.box[2]++
  ];
  for(const mutate of changes){const rows=trialSeries();mutate(rows);assert.deepEqual(read(rows),{});}
});

function refuge(){
  const frame=Array.from({length:12},()=>Array(14).fill(0));
  const board={level:2,frame,availableActionIds:[5,6]};
  const prior={sequence:4,palette,command:{id:5},choice:{criterion:'lit-route.exposure-ranking-and-measured-phase.v1',evidence:['before'],
    facts:{kind:'sample',origin:[2,8],target:[2,8],goal:[10,2],route:[],routeLength:0,
      scene:{actor:[2,8],goal:[10,2]},samples:5,period:null,timing:{elapsed:4,period:0,samples:['a','b','c','d','e']},pauseFrames:4,
      failedSites:[[2,10]],exposedSites:['4,4','6,4']}},publicBefore:copy(board),publicAfter:{...copy(board),frames:[frame]},
    receipt:{nativeCheck:{matched:false,reason:'path_refused_or_interrupted'}}};
  const current={sequence:5,palette,command:{id:6,data:{x:6,y:6}},choice:{criterion:prior.choice.criterion,evidence:['before'],
    facts:{kind:'refuge',origin:[2,10],target:[6,6],goal:[10,2],route:[[4,10],[6,10],[6,8],[6,6]],routeLength:4,
      scene:{actor:[2,10],goal:[10,2],tiles:[{point:[2,6],lit:0},{point:[4,6],lit:0},{point:[6,6],lit:0}]},
      interrupted:true,timing:null,samples:0,lit:0,period:null,failedSites:[[2,10],[2,8]],
      exposedSites:['4,4','6,4','8,4'],compared:[{lit:0,toward:0,length:4,nearFailure:false},{lit:0,toward:0,length:6,nearFailure:false}]}},
    publicBefore:copy(board),publicAfter:{...copy(board),frames:[frame]},receipt:{nativeCheck:{matched:true}}};
  return [prior,current];
}
test('restart the timing count while retaining prior exposure evidence and route comparison',()=>{
  const out=read(refuge());assert.match(out.reason,/Keep the recorded exposure sites/);
  assert.match(out.reason,/4-step route.*6 steps for the next/);
  assert.match(out.reason,/before any repeat was confirmed/);
  const altered=refuge();altered[1].publicAfter.frames=[];
  assert.equal(read(altered).reason,out.reason,'the later return cannot supply this choice');
});
test('missing exposure history, contradictory cycle or tied routes prevent the restart explanation',()=>{
  for(const mutate of [r=>r[1].choice.facts.exposedSites.shift(),r=>r[0].choice.facts.period=5,
    r=>r[1].choice.facts.compared[1].length=4,r=>r[1].choice.facts.failedSites.pop(),
    r=>r[1].choice.facts.exposedSites.push('6,6')]){
    const rows=refuge();mutate(rows);assert.deepEqual(read(rows),{});
  }
});

function gapSeries(){
  const openings=[[4,2,6,4],[4,6,6,8],[10,2,12,4],[10,6,12,8]];
  return [1,2,3,4,1].map((id,j)=>{
    const frame=Array.from({length:12},()=>Array(16).fill(0));
    const board={level:1,frame,availableActionIds:[1,2,3,4]};
    return {sequence:j+1,palette,command:{id},publicBefore:board,publicAfter:{...board,frames:[frame]},
      choice:{criterion:'cavity-access.measured-stop-or-contrasting-control.v1',evidence:['gaps'],
        facts:{strategy:'compare_access_to_slot',command:'ACTION'+id,openingEvidence:'gaps',slots:4,openings}}};
  });
}
test('retain first directional checks and shorten a repeated check only after the same gaps recur',()=>{
  const rows=gapSeries(),reader=createEvidenceScopeReading();
  rows.slice(0,4).forEach(x=>assert.deepEqual(reader(x),{}));
  assert.match(reader(rows[4]).expectation,/columns 6 and 12 during Up/);
  for(const mutate of [r=>r[4].sequence++,r=>r[4].choice.facts.openings=copy(r[4].choice.facts.openings).slice(1),
    r=>r[4].choice.evidence=[],r=>r[4].publicBefore.level=2]){
    const altered=gapSeries();mutate(altered);assert.deepEqual(read(altered),{});
  }
});
