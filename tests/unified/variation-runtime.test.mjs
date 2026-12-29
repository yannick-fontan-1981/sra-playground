import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {PulseStudy,clockForecast} from '../../src/gsa/factors/variations/pulse.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {Reasoner} from '../../src/gsa/factors/agent.mjs';
const screen=(n,run=n,{rotate=false,scale=1,w=12,a=4,b=9,marker=false}={})=>{
  let rows=Array.from({length:w},(_,y)=>Array.from({length:w},(_,x)=>
    y===1&&(marker?x===run:x>=1&&x<=run)?a:x===w-3&&y===w-3&&n%2?b:0));
  if(rotate)rows=rows[0].map((_,x)=>rows.map(r=>r[x]).reverse());
  rows=rows.flatMap(r=>Array.from({length:scale},()=>r.flatMap(t=>Array(scale).fill(t))));
  return {rows,o:{observation_ref:'r'+n,frame_hash:'f'+n,state:'NOT_FINISHED',levels_completed:0,
    available_action_refs:[1,2,3,4].map(d=>'ACTION'+d)},left:40-n};
};
const goal=(opts={})=>{
  const engine=new Reasoner({},{pulseLaws:true,...opts});
  engine.boundary();
  return engine;
};


function issued(opts={},settings){
  const engine=goal(settings);
  for(let n=0;n<2;n++){
    const d=engine.decide(screen(n,n,opts));
    assert(!d.modeling.question.pulse);
    engine.feedback(screen(n+1,n+1,opts));
  }
  const decision=engine.decide(screen(2,2,opts));
  return {engine,decision,proof:decision.modeling.question.pulse};
}
test('public frames drive the two procedures before observing the outcome, including transformed frames',()=>{
  for(const opts of [{},{rotate:true,scale:2,w:15,a:6,b:5},{rotate:true,w:17,a:8,b:1},{scale:3}]){
    const {engine,proof}=issued(opts);
    assert.deepEqual(proof.source,['r0','r1']);
    assert.deepEqual(proof.hypotheses,['Q11.021','Q11.025']);
    assert.equal(proof.patch.w,opts.scale??1);
    assert.equal(proof.patch.target,opts.a??4);
    assert.equal(proof.every,1);
    assert.equal(proof.familiar,0);
    assert.deepEqual(proof.whenIndependentChange,[0,1]);
    engine.feedback(screen(3,3,opts));
    const q=engine.modelReceipt().pulse;
    assert(q.measured&&q.elsewhere&&q.split);
    assert.deepEqual(q.matches,[true,false,true]);
    assert.equal(engine.report().factored.pulse.separated,1);
  }
});
test('an isolated debit, a silent control and absent follow-up lead to different verdicts',()=>{
  const a=issued(),b=issued(),c=issued();
  assert.deepEqual(a.proof,b.proof);
  assert.deepEqual(b.proof,c.proof);
  const quiet=screen(3,3);
  quiet.rows=screen(2,3).rows;
  a.engine.feedback(quiet);
  assert.deepEqual(a.engine.modelReceipt().pulse.matches,[true,false,false]);
  const still=screen(3,2);
  still.rows=screen(2,2).rows;
  b.engine.feedback(still);
  assert.deepEqual(b.engine.modelReceipt().pulse.matches,[false,true,true]);
  assert(!b.engine.world.pulse.track);
  const next=screen(3,0);
  next.o.levels_completed++;
  c.engine.feedback(next);
  assert.deepEqual(c.engine.modelReceipt().pulse,{measured:false});
  assert.equal(c.engine.report().factored.pulse.unknown,1);
});
test('a moving marker is not a strip being filled or drained',()=>{
  assert(!issued({marker:true}).proof);
  assert(!issued({rotate:true,marker:true,scale:2}).proof);
});
const action=(d,utility=1)=>({command:{d},relation:'response',utility});
function study(second=2){
  const s=new PulseStudy();
  for(const [i,d] of [1,second].entries()){
    s.observe(transition(scan(screen(i).rows),{d},scan(screen(i+1).rows),'o'+i),String(d));
  }
  return s;
}
test('a new command resolves a real tie, while a known route, a large cost, a short budget and recovery prevail',()=>{
  const s=study(),view=scan(screen(2).rows),first=action(2),other=action(3,.98);
  const call=(initial=first,alternative=other,left=3,seen=false)=>
    s.propose(view,initial,[initial,alternative],left,()=>.85,()=>seen);
  assert.equal(call().choice,other);
  assert.equal(call().proof.initial,'2');
  assert.equal(call().proof.selected,'3');
  assert.deepEqual(clockForecast(2,false).whenIndependentChange,[0,1]);
  assert(!call({...first,route:[1,2]}).proof.switched);
  assert(!call(first,action(3,.8)).proof.switched);
  assert(!call(first,other,2).proof.switched);
  assert(!call(first,other,3,true).proof.switched);
  s.interrupt();
  assert(!call());
  assert(!study(1).track);
});
test('the previous autonomous policy is recoverable and silent about the variation',()=>{
  assert.deepEqual(configuration('factoredpulseswithoutpulses'),configuration('factoredreservations'));
  assert(!issued({},{pulseLaws:false}).proof);
});
