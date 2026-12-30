import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {widerContact} from '../../src/gsa/factors/other-witnesses.mjs';
import {catalogue,choice} from '../../src/gsa/factors/study-source.mjs';
import {ActiveSurvey} from '../../src/gsa/factors/active-survey.mjs';
import {strip} from '../../scripts/unified/compare-surveys.mjs';

function example(){
  const rows=Array.from({length:12},()=>Array(12).fill(0));
  for(let j=4;j<6;j++)for(let i=0;i<2;i++)rows[j][i]=7;
  for(let j=4;j<8;j++)for(let i=2;i<10;i++)rows[j][i]=2;
  for(let j=4;j<8;j++)for(let i=4;i<8;i++)if(i===4||i===7||j===4||j===7)rows[j][i]=1;
  const source=scan(rows),actor=source.label([0,4]),material=source.label([4,4]);
  const pair=[material,source.label([5,5])];
  const context={actor,material,source,pair,cuts:[]};
  const observed=([x,y],answer)=>({...widerContact(context,[x,y],'component'),answer});
  const history=[observed([3,4],false),observed([4,4],true)];
  const motions=[[2,[0,1]],[4,[1,0]],[3,[-1,0]],[1,[0,-1]]];
  return {problem:{actor,source,material,pair,motions,history},start:[4,4],poses:[[4,4],[3,4]],reserve:5};
}
function participant(mode){
  const s=new ActiveSurvey(undefined,mode),challenge=example();
  s.source.sample=()=>challenge;
  s.sample({});
  return s;
}
function view(id,left=20){
  return {o:{frame_hash:'hash'+id,observation_ref:String(id),available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4'],
    levels_completed:0,state:'NOT_FINISHED'},rows:example().problem.source.rows,canUndo:true,left};
}

test('a new setting must be measured independently of the plan already under way',()=>{
  const {problem,poses,start,reserve}=example();
  const s=catalogue(problem,poses,start,reserve);
  assert(s.selected.length);assert.equal(s.question.related,0);
  assert.equal(s.question.laws,28);
  assert.equal(catalogue({...problem,motions:[]},poses,start,reserve),undefined);
  for(const mode of ['record','useful']){
    const agent=participant(mode);
    assert.equal(agent.propose(view(0)),undefined);
    assert.equal(agent.stats.deferred,1);
  }
  const unpaid=participant('explore');
  assert.equal(unpaid.propose(view(0,reserve)),undefined);
  assert.equal(unpaid.stats.moves,0);
});
test('another endpoint is preferred to a repeated failed test, with a reserved return',()=>{
  const s=participant('explore');
  const v=s.active,one=choice(v,100);
  assert(one);assert.equal(choice(v,0),undefined);
  const d=s.propose(view(1));
  assert(d.modeling.question.investigation);
  assert.throws(()=>s.propose(view(1)));
  const result=s.observe(view(2));assert(result.approach);assert.equal(s.stats.measurements,0);
  const recovery=s.propose(view(2));assert.equal(recovery.host,'undo');
  const after=view(1);after.o.observation_ref='new';
  assert.equal(s.observe(after).outcome,'restored');
  assert.equal(s.stats.undone,1);assert(!s.invalid);
  const two=choice(v,100);
  assert.notDeepEqual(two.route.at(-1).position,one.route.at(-1).position);
});
test('an incorrect return or missing permission cancels the suspended plan',()=>{
  for(const missing of [true,false]){
    const s=participant('explore');
    s.propose(view(1));s.observe(view(2));
    const b=view(2);b.canUndo=!missing;
    s.propose(b);
    if(!missing)assert(s.observe(view(3)).returnFailed);
    assert(s.invalid);assert.equal(s.active,undefined);assert.equal(s.stats.finished,0);
    s.boundary();assert(!s.invalid);
  }
});
test('a return must match the whole public trace and must be paired',()=>{
  const steps=[{action:1,after:'b'},{action:'undo',after:'a'}];
  const forward={outcome:'refuted',modelReceipt:{scopeResearch:{outcome:'refuted'}},modeling:{question:{investigation:{index:1}}}};
  const back={outcome:'restored',modelReceipt:{scopeResearch:{outcome:'restored'}},restoration:{reason:'compareConditionalEffects'}};
  const r=strip('a',steps,[forward,back]);
  assert.equal(r.sequence.length,0);assert.equal(r.recovered.length,1);
  assert.throws(()=>strip('c',steps,[forward,back]));
  assert.throws(()=>strip('a',steps,[forward,{}]));
});
