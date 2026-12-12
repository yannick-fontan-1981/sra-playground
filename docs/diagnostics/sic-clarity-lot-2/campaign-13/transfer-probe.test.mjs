import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {actorChoiceRationale} from '../../../../src/sic/choice-actor-rationales.ts';
import {withActorRouteExpectation} from '../../../../src/sic/choice-actor-expectation.ts';
import {withImmediateActorObligations} from '../../../../src/sic/choice-actor-obligations.ts';
import {receptionClarityChoice} from '../../../../src/sic/choice-reception-clarity.ts';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {transferReading,transferReturn,transferResultText} from '../../../../src/sic/transfer-probe-reading.ts';
import {isReasoningClause} from '../../../../src/sic/reasoning-english.ts';
const palette=['#000000','#ffffff','#ef4141','#2765d3','#50b848'];
const ref=(n,frame)=>'tiles:epoch:3:revision:'+n+':frame:'+createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
const capture=(v,observationRef)=>captureChoiceRationale(v,{observationRef,level:3,sequence:6,stepIndex:0});

function tiles(vertical=false,striped=true) {
  const frame=Array.from({length:18},()=>Array(18).fill(0));
  function draw(rows,[x,y],pixels){
    pixels.forEach((v,i)=>{rows[3*y+1+Math.floor(i/3)][3*x+2+i%3]=v});
  }
  const pos=(x,y)=>vertical?[y,x]:[x,y], sprite=i=>[0,i,0,i,i,i,0,i,0];
  const from=pos(1,1),to=pos(2,1),peer=[4,4],end=pos(3,1),command=vertical?'ACTION2':'ACTION4';
  draw(frame,from,sprite(2));draw(frame,to,striped?[1,4,1,4,1,4,1,4,1]:Array(9).fill(1));draw(frame,peer,sprite(3));
  const after=structuredClone(frame);
  draw(after,to,sprite(2));draw(after,from,Array(9).fill(0));
  const before=ref(7,frame), prior=ref(4,[]), goals=[end,[3,3]];
  const facts={kind:'compose_group_destination_after_access',command,actor:2,index:0,planned:2,from,to,goals,unoccupied:goals,
    actors:[{ink:2,cell:from},{ink:3,cell:peer}],directions:[{action:command,axis:pos(1,0),evidence:prior}],
    role:{moved:true,contact:false,capacity:0},next:{command,actor:2,from:to,to:end},
    routeLeg:{actor:2,from,end,assigned:end,moves:2,gates:[]},
    relay:{goals,remaining:2,addedSupports:[],movedLoads:[],finalActors:goals}};
  const forecast={kind:'pose',guard:'relay_pose',actors:[{ink:2,from,to},{ink:3,from:peer,to:peer}],
    groups:[{kind:'support',before:[to],after:[to]}],fields:[]};
  const c=capture(withImmediateActorObligations(withActorRouteExpectation(actorChoiceRationale(facts,[before,prior]),forecast)),before);
  const r={sessionId:'tiles',sequence:7,command:vertical?2:4,fromLevel:3,toLevel:3,frameCount:1,
    nativeCheck:{family:'sic_observed_actor_composition',observationRef:ref(8,after),matched:false,reason:'actor_outcome_contradicted'}};
  return {c,r,b:{before:frame,after,frames:[after]}};
}

test('Two correct poses and a failed prediction can coexist on a covered support',()=>{
  for(const vertical of [false,true]){
    const {c,r,b}=tiles(vertical);
    assert.match(transferReading(c,'reason',palette),vertical?/foothold at row 3, column 2.*down/:/foothold at row 2, column 3.*right/);
    assert.equal(transferReading(c,'expectation',palette),undefined);
    const result=transferReturn(c,r,b);
    assert.ok(isReasoningClause(result));
    assert.match(transferResultText(c,result,palette),/checkered square.*stayed put.*differs.*Recheck/);
    result.clauses.pop();
    assert.equal(transferResultText(c,result,palette),undefined);
    assert.equal(transferReturn(c,{...r,command:1},b),undefined);
    assert.equal(transferReturn(c,r,{...b,frames:[]}),undefined);
    r.nativeCheck.matched=true;
    assert.equal(transferReturn(c,r,b),undefined);
  }
});

test('A plain square or an unverified direction cannot support this reading',()=>{
  const {c,r,b}=tiles(false,false);
  assert.equal(transferReturn(c,r,b),undefined);
  c.facts.directions[0].axis=[0,1];
  assert.equal(transferReading(c,'reason',palette),undefined);
});

test('A rightward trial and a measured step have distinct purposes before the response',()=>{
  const before=ref(7,[]);
  for(const trial of [true,false]){
    const facts={actor:[3,5],direction:[1,0],command:'ACTION4',kind:trial?'trial':'route',measured:!trial};
    const c=capture(receptionClarityChoice(facts,[before]),before);
    assert.match(transferReading(c,'reason',palette),trial?/Try Right from row 6, column 4/:/Right worked once/);
    assert.equal(transferReading(c,'expectation',palette),undefined);
    c.facts.measured=trial;
    assert.equal(transferReading(c,'reason',palette),undefined);
  }
});
