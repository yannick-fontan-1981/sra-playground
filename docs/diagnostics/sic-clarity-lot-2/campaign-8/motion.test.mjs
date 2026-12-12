import test from 'node:test';
import assert from 'node:assert/strict';
import {observedMotion} from '../../../../src/sic/observed-motion.ts';
import {observedJointContradiction} from '../../../../src/sic/observed-joint-contradiction.ts';
import {observedControlTest} from '../../../../src/sic/observed-control-test.ts';
import {isReasoningClause,renderSentence} from '../../../../src/sic/reasoning-english.ts';

const blank=(w=23,h=16)=>Array.from({length:h},()=>Array(w).fill(0));
const palette=['#000000','#E53AA3','#FFDC00','#1E93FF','#4FCC30'];
const ref='demo:epoch:1:revision:1:frame:abcd',end='demo:epoch:1:revision:2:frame:4321';
function trial(criterion,facts,command,reason){
  return {
    c:{criterion,facts,evidence:[ref],capturedAt:{stepIndex:0,sequence:0,level:1,observationRef:ref}},
    r:{sessionId:'demo',command,sequence:1,fromLevel:1,toLevel:1,nativeCheck:{reason,matched:true,observationRef:end}},
    b:{before:blank(),after:blank()},
  };
}
function check(t,reader,pattern,...changes){
  const result=reader(t);
  assert.ok(isReasoningClause(result));
  assert.match(renderSentence(result,palette),pattern);
  for(const change of changes){
    const copy=structuredClone(t);
    change(copy);
    assert.equal(reader(copy),undefined,String(change));
  }
}

function lateral(){
  const t=trial('descent_clarity.move.opening',{origin:[16,8],target:[8,8],endpoint:[8,8],input:'ACTION3',
    movementKnown:true,tiles:{'16,8':'air','12,8':'air','8,8':'air'},drop:false,index:1,commands:2},3,'lateral_displacement_observed');
  t.c.capturedAt.stepIndex=1;
  t.c.continuation={action:0,observationRef:ref,guard:'descent_corridor_and_target_retained',matched:true,reason:t.r.nativeCheck.reason};
  t.c.evidence=['previous'];
  const sprite=[[0,1,0],[2,1,2],[0,1,0]];
  const picture=(x,y)=>{
    const rows=blank();
    sprite.forEach((row,i)=>rows[y-1+i].splice(x-1,3,...row));
    return rows;
  };
  t.b.before=picture(12,8);
  t.b.after=picture(8,8);
  t.b.frames=[picture(10,8),picture(8,8),picture(8,10),picture(8,11),picture(8,10),picture(8,8)];
  t.r.frameCount=t.b.frames.length;
  t.r.translation=null;
  return t;
}
const motion=({c,r,b})=>observedMotion(c,r,b);
test('The route origin is not the start of this step. Track the screen excursion only through a complete return',()=>{
  check(lateral(),motion,/from pixel \(13, 9\) to pixel \(9, 9\).*reached pixel \(9, 12\) and returned to pixel \(9, 9\)/,
    t=>t.c.continuation.matched=false,t=>t.c.continuation.reason='unavailable',t=>t.c.facts.index=0,
    t=>t.c.facts.target[0]++,t=>t.c.facts.tiles['11,8']='air',t=>t.b.frames[3][11][8]=4,
    t=>t.b.frames[2]=t.b.before,t=>t.b.frames[3]=t.b.frames[1],t=>t.b.frames.pop(),
    t=>t.b.frames[2].forEach(row=>row.splice(15,3,...row.slice(7,10))));
});
test('The centre of a native translation must match the immediate step of the measured corridor',()=>{
  const t=lateral();
  t.b.frames=t.b.frames.slice(0,2);
  t.r.frameCount=2;
  t.r.translation={from:[11,7,13,9],to:[7,7,9,9],sprite:t.b.before.slice(7,10).map(r=>r.slice(11,14)),targetBefore:blank(3,3)};
  check(t,motion,/from pixel \(13, 9\) to pixel \(9, 9\) over 2 frames/,
    s=>s.r.translation.from=[15,7,17,9],s=>s.c.facts.movementKnown=false,s=>s.c.continuation.observationRef=end);
});

function relay(transfer){
  const from=[1,1],to=transfer?from:[2,1],other={ink:2,cell:[4,3]},control=transfer?[3,1]:to;
  const actors=[{ink:3,cell:from},other],gate=[2,3],cmd=transfer?5:4;
  const t=trial('actors.test_control_link',{actor:3,actors,from,to,command:'ACTION'+cmd,index:0,
    directions:[{action:'ACTION4',axis:[1,0],evidence:ref}],control:{at:control,passages:[gate],release:false},
    routeLeg:{actor:3,from,end:to,event:transfer,gates:[{cell:gate,open:true}]},
    relay:{addedSupports:[],movedLoads:transfer?[control]:[],...(transfer?{
      future:{kind:'transfer',remaining:0,command:'ACTION5',objectFrom:[[1,2]],objectTo:[control]}}:{})}},cmd,'actor_outcome_observed');
  const m=t.r.nativeCheck.observationFacts={kind:'relay_pair',beforeRef:ref,afterRef:end,prior:actors,
    pieces:[other,{ink:3,cell:to}],gates:[{cell:gate,before:false,after:true}]};
  for(const [parts,view] of [[actors,t.b.before],[m.pieces,t.b.after]]) for(const {ink,cell:[x,y]} of parts)view[3*y+1][3*x+1]=ink;
  t.b.before[10][7]=4;
  t.b.before[7][4]=2;
  t.b.after[4][10]=1;
  return t;
}
const observed=({c,r,b})=>observedControlTest(c,r,b);
test('A gate must have two readings independent of the actor reaching a control',()=>{
  check(relay(false),observed,/onto the control at row 2, column 3.*passage at row 4, column 3 opened/,
    s=>s.r.nativeCheck.observationFacts.gates=[],s=>s.r.nativeCheck.observationFacts.gates[0].before=true,
    s=>s.r.nativeCheck.observationFacts.beforeRef=end,s=>s.c.facts.directions[0].axis=[0,1],
    s=>s.c.facts.control.release=true,s=>s.c.facts.control.passages=[[2,2]],s=>s.c.facts.relay.movedLoads=[[1,1]]);
});
test('A changed source and a changed landing do not prove the object arrived',()=>{
  check(relay(true),observed,/patterns at row 3, column 2 and row 2, column 4 changed.*transfer of the object remains unconfirmed.*opened/,
    s=>s.b.before[7][4]=0,s=>s.b.after[4][10]=0,s=>s.b.before[10][7]=0,
    s=>s.r.nativeCheck.observationFacts.shift={from:[1,2],to:[3,1]},s=>s.c.facts.relay.future.remaining=1);
});

function contradiction(){
  const t=trial('transport-contact.push-stance-and-joint-occupation.v1',
    {push:false,nextPush:true,from:[2,2],to:[1,2],stance:[3,2],movesToPush:2},4,'joint_occupation_contradicted');
  t.r.nativeCheck.matched=false;
  t.plan={guard:'current_transport_scope_bound',steps:[{action:'Right'}],
    resolutionEvidence:{projectedPaths:{paths:[[[7,4],[10,4],[10,7],[7,7]]] }},
    subjects:[{box:[6,3,8,5]},{box:[6,6,8,8]}]};
  for(const [x,view] of [[7,t.b.before],[10,t.b.after]]) {
    view[4][x]=4;
    view[7][x]=2;
  }
  return t;
}
const joint=({c,r,b,plan})=>observedJointContradiction(c,r,plan,b);
test('One predicted arrival can coexist with a refuted push stance. A failed guard alone proves neither',()=>{
  check(contradiction(),joint,/green piece reached.*row 2, column 4.*yellow piece would stay at row 3, column 3.*moved to row 3, column 4.*cancelled.*green piece at row 3, column 4/,
    s=>s.b.after[7][10]=0,s=>s.b.after[4][10]=0,s=>s.b.after[7][7]=2,s=>s.r.nativeCheck.matched=true,
    s=>s.c.facts.push=true,s=>s.c.facts.stance=[2,3],s=>s.r.command=3,s=>s.plan.subjects.pop(),
    s=>s.plan.resolutionEvidence.projectedPaths.paths[0][2][0]++,s=>s.r.nativeCheck.reason='unavailable');
});
