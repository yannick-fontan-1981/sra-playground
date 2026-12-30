import test from 'node:test';
import assert from 'node:assert/strict';
import {instrument,answer,commonProbe,probeBounds} from '../../src/gsa/factors/common-probe.mjs';
import {couplings,projection,RoleDynamics,codeOf} from '../../src/gsa/factors/role-dynamics.mjs';
import {indexWorld} from '../../src/gsa/factors/processes.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('Choose a measurement from different predictions, without crediting a false shared premise',()=>{
  const q=instrument([{x:1,y:1,held:true,detail:true},{x:1,y:3,held:true},{x:2,y:1,held:true}]);
  assert.deepEqual(q.different,['x','y']);
  assert.deepEqual(q.incomplete,['detail']);
  assert.deepEqual(answer(q,{x:1,held:true}).indices,[0,1]);
  assert.equal(answer(q,{held:true}).status,'missing');
  assert.equal(answer(q,{x:2,y:3}).status,'outside');
  const v=answer(q,{x:2,y:1,held:false});
  assert.equal(v.status,'narrowed');assert(!v.complete);assert.deepEqual(v.invalid,['held']);
  assert.equal(answer(q,{x:2,y:1,held:false},{required:['held']}).status,'premise');
  assert.equal(answer(q,{x:2,y:1,held:false},{strict:true}).status,'premise');
  assert.equal(answer(q,{x:2},{required:['held']}).status,'missing');
  assert.equal(instrument([{},{x:2}],{fields:0}).status,'limited');
});
const domain=()=>({
  identify:t=>t,goal:t=>t===5,
  actions:s=>s===1?['turn','test']:['turn'],
  *project(s,op){
    const states=op==='test'?[2,3]:[s+1,s+1];
    for(const state of states)yield {state,reading:{visible:state}};
  }
});
test('Construct a common approach ending in a question and reserve a following command',()=>{
  const r=commonProbe(0,domain(),{remaining:3});
  assert.equal(r.status,'test');assert.deepEqual(r.path,['turn','test']);
  assert.deepEqual(r.view.different,['visible']);
  assert.equal(commonProbe(0,domain(),{remaining:2}).status,'open');
  assert.equal(commonProbe(0,{...domain(),worth:()=>0},{remaining:3}).status,'open');
  assert.equal(commonProbe(0,{...domain(),goal:t=>t===2},{remaining:4}).status,'plan');
});
test('No inference of interchangeability from hidden changes, cycles or exhausted search',()=>{
  const d=domain();
  const small=changes=>commonProbe(0,d,{remaining:5,bounds:{...probeBounds,...changes}});
  for(const changes of [{states:1},{tests:1},{commands:0},{horizon:0},{models:1}])
    assert.equal(small(changes).status,'limited');
  assert.throws(()=>small({tests:Infinity}));
  const r=commonProbe(0,{...d,*project(){yield {state:1,reading:{x:0}};yield {state:2,reading:{x:0}}}},{remaining:5});
  assert.equal(r.status,'open');assert.equal(r.meter.unseen,1);
  const q=commonProbe(0,{...d,*project(s){yield {state:s,reading:{x:s}}}},{remaining:5});
  assert.equal(q.meter.repeated,1);assert.equal(q.status,'open');
});
function line(){
  const count=7;
  return indexWorld({base:{turn:0,agents:[3],crates:[4],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[2],count,sites:[6],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[],gates:[],reflectors:[],step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
}
test('An observed displacement supports a joint operation without a stored assignment',()=>{
  const g=line(),m=new RoleDynamics(g),q=m.forecast(m.state,4);
  assert.equal(new Set(couplings(g,0).map(codeOf)).size,q.models.length);
  const answer={state:{...g.base,agents:[4],crates:[5]}};
  const r=m.compare(q,answer);
  assert.equal(r.left,1);
  const op=m.live[0][0];assert(op.translation);
  assert.deepEqual(projection(g,answer.state,4,op).state.crates,[6]);
  assert.throws(()=>m.compare(q,answer));
  const counter=m.compare(m.forecast(m.state,4),{state:{...g.base,agents:[4],crates:[3]}});
  assert.equal(counter.status,'reopened');
  m.state=answer.state;
  assert.throws(()=>m.compare(q,answer));
});
test('The same geometry can transfer a displacement from behind or give way without an observed change',()=>{
  const g=line(),m=new RoleDynamics(g);
  const q=m.forecast(m.state,3);
  const retained=m.compare(q,{state:{...g.base,agents:[2],crates:[3]}});
  assert.equal(retained.left,1);
  assert.deepEqual(m.live[0][0].from,[-1,0]);
  const h=line();h.base.crates=[];
  assert.deepEqual(couplings(h,0),[{}]);
});

test('A hidden premise cannot be learned from failure of a common prediction',()=>{
  const m=new RoleDynamics(line()),q=m.forecast(m.state,3);
  const r=m.compare(q,{state:{...m.state,turn:1,agents:[2],crates:[3]}});
  assert.equal(r.status,'premise');
  assert.equal(r.prior,r.left);
  assert.equal(m.live[0].length,m.candidates[0].length);
});

test('Each comparison uses only public development prefixes and the same decided questions',()=>{
  const a=read('docs/unified/evidence/U608a-local.json.gz');
  assert.equal(a.part,'development');
  assert.equal(new Set(a.records.map(r=>r.code)).size,40);
  assert.equal(a.reached,10);
  for(const t of [a.summary,a.strict]){
    assert.equal(t.measured,t.unanimous+t.ambiguous);
    assert.equal(t.independent,t.unanimous);
    assert.equal(t.correct-t.independentCorrect,t.newlyCorrect-t.lost);
    assert.equal(t.measured,t.matching+t.refused);
    assert.equal(t.correct,a.records.reduce((n,r)=>n+(t===a.summary?r.data.stats:r.strict).correct,0));
  }
  assert.equal(a.hindsight,a.records.reduce((n,r)=>n+Math.max(r.data.stats.independentCorrect,...Object.values(r.data.fixed)),0));
  assert.deepEqual([a.summary.unanimous,a.summary.correct,a.hindsight,Math.max(...Object.values(a.fixed))],
    [3374,3177,3017,2817]);
});
