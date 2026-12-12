import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {measuredStep} from '../../../../scripts/sic-measured-observation.mjs';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';

function example(ink=1,other=2,axis=[1,0],command=4){
  const before=[[ink,0],[other,0]], after=[[0,ink],[other,0]];
  const ref=(frame,n)=>'run:epoch:1:revision:'+n+':frame:'+createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
  const start=ref(before,1), end=ref(after,2);
  const from=[4,5],to=from.map((v,i)=>v+axis[i]);
  const stationary={ink:other,cell:[2,3]};
  const prior=[{ink,cell:from},stationary], pieces=[stationary,{ink,cell:to}];
  const facts={command:'ACTION'+command,actor:ink,from,to,actors:prior,directions:[{action:'ACTION'+command,axis,evidence:start}],
    routeLeg:{actor:ink,from,end:to,moves:1},relay:{addedSupports:[],movedLoads:[]},control:{at:to}};
  const choice={criterion:'actors.test_control_link',evidence:[start],capturedAt:{observationRef:start,sequence:0,level:1},facts};
  const observationFacts={kind:'relay_pair',prior,pieces,beforeRef:start,afterRef:end,gates:[]};
  const nativeCheck={family:'route',reason:'actor_outcome_observed',matched:true,observationRef:end,observationFacts};
  return {decisionRef:start,publicBefore:{frame:before},publicAfter:{frame:after},
    decision:{family:'route',resolutionEvidence:{choice}},receipt:{sessionId:'run',sequence:1,fromLevel:1,toLevel:1,command,nativeCheck},
    summary:{action:1,count:1,command,choice,reasoning:{evidenceRef:end}}};
}
const read=r=>measuredStep(r).reasoning.observation;
const text=r=>resolutionSentence(read(r),['black','red','green','blue','yellow'],r.summary.choice);
test('A paired move requires two measured positions, not pressure or a new foothold',()=>{
  const r=example();
  assert.match(text(r),/Right moved .*row 6, column 5 to row 6, column 6 while .*stayed at row 4, column 3/);
  assert.match(text(r),/effect of the control remains unconfirmed/);
  assert.doesNotMatch(text(r),/held|support|foothold/);
  const s=measuredStep(r);
  assert.equal(resultClauses(s).at(-1),s.reasoning.observation);
  assert.ok(!resultClauses({...s,count:2}).includes(s.reasoning.observation));
});
test('Reversed inks, vertical movement and four stable gates retain their separate states',()=>{
  const r=example(4,3,[0,-1],1);
  r.receipt.nativeCheck.observationFacts.gates=[true,false,true,true].map((state,x)=>({cell:[x,0],before:state,after:state}));
  assert.match(text(r),/Up moved .*3 visible passages stayed open. The passage at row 1, column 2 stayed closed/);
});
test('Omit a plain motion for a possible support, a load, a reflector, a switch or conflicting evidence',()=>{
  for(const change of [
    f=>f.relay.addedSupports.push([2,2]),f=>f.relay.movedLoads.push([1,3]),f=>f.relay.held={},
    f=>f.reflection={},f=>f.forecast={},f=>f.select=2,f=>f.directions[0].axis=[0,1],f=>f.directions[0].evidence='later',
    (_,m)=>m.shift={},(_,m)=>m.pieces[0]={ink:2,cell:[0,0]},(_,m)=>m.pieces[1]={ink:1,cell:[2,3]},
    (_,m)=>m.prior[0]={ink:2,cell:[1,3]},(_,m)=>m.pieces[1]={ink:1,cell:[3,3]},
    (_,m)=>m.gates.push({cell:[1,1],before:true,after:false}),
    (_,m)=>m.gates=Array(2).fill({cell:[1,1],before:true,after:true}),
    (_,m)=>m.afterRef=m.beforeRef,(_,m,r)=>r.receipt.nativeCheck.matched=false,
    (_,m,r)=>r.publicBefore.frame[0][0]++,(_,m,r)=>r.publicAfter.frame[1][0]++,(_,m,r)=>r.receipt.sessionId='elsewhere',
    (_,m,r)=>r.decision.family='other',(_,m,r)=>r.summary.completed=true]){
    const r=example();
    const saved=read(r);
    change(r.summary.choice.facts,r.receipt.nativeCheck.observationFacts,r);
    r.summary.reasoning.observation=saved;
    assert.equal(read(r),undefined,change.toString());
  }
});
