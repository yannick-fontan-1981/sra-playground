import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {assess} from '../../scripts/unified/variation-conditioned.mjs';
import {signature} from '../../scripts/unified/variation-screen.mjs';
import {casesAt,prototypeLibrary,prototypeIndex,geometry,conditioned,compareProspects} from '../../src/gsa/factors/variations/conditioned.mjs';
import {InputStudy,activityCounts} from '../../src/gsa/factors/variations/input-study.mjs';
import {MaterialAnalogies} from '../../src/gsa/factors/variations/situations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition}from'../../src/gsa/factors/changes.mjs';
import {Reasoner,configuration}from'../../src/gsa/factors/agent.mjs';
const present=(n,positions,menu=[1,2,3,4])=>{const rows=Array.from({length:18},()=>Array(18).fill(0));
  for(const [i,x] of positions.entries())rows[2+i*3][x]=i+1;
  return {rows,o:{observation_ref:'r'+n,frame_hash:positions.join('/'),state:'NOT_FINISHED',
    levels_completed:0,available_action_refs:menu.map(d=>'ACTION'+d)},left:40-n}};
const shift=(xs,k)=>xs.map((x,i)=>i<k?x===3?8:3:x);
const player=()=>{const g=new Reasoner({},{materialAnalogies:true,analogyOrder:true,signalTests:true});g.boundary();return g};
const act=(d,utility=1)=>({command:{d},relation:'response',utility});
function prepareStudy({motions=[0,0,1,2],keys=[2,2,3,3]}={}){
  const g=new MaterialAnalogies(),q=new InputStudy(g);
  let positions=[3,3,3,3,3],s=scan(present(0,positions).rows);
  for(const [i,k] of motions.entries()){
    const command={d:keys[i]};
    positions=shift(positions,k);
    const next=scan(present(i+1,positions).rows);
    g.observe(transition(s,command,next,'r'+i),command);
    s=next;
  }
  return {q,s,positions,g};
}

test('One hundred executable systems yield hypotheses under strict family exclusion',()=>{
  const t=assess();
  assert.equal(signature(t),signature(JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U298a-conditioned.json.gz')))));
  assert.equal(t.active.correct,1700);
  assert.equal(t.active.gained-t.active.lost,83);
  assert.equal(t.active.flat,469);
  assert.equal(t.active.flatCorrect,95);
  assert.equal(t.active.flatWrong,339);
  assert.equal(t.frozen.flat,1092);
  assert.equal(t.frozen.flatWrong,924);
  assert.equal(t.frozen.protected,2800);
  assert.equal(t.without.correct,1617);
  assert.equal(t.without.supported,0);
});
test('Input geometry respects translation, reflection, unit changes and missing data',()=>{
  assert.deepEqual(geometry([0,2,0,2]),{unit:2,key:'1,0,1,1,0,1'});
  const a=geometry([[0,0],[2,3],[0,0],[2,3]]),b=geometry([[5,6],[1,0],[5,6],[1,0]]);
  assert.equal(a.key,b.key);assert.equal(a.unit*2,b.unit);
  assert(!geometry([0,null,0,1]));
  assert(!geometry([1,1,1,1]));
  const v=[0,0,0];
  Object.defineProperty(v,3,{get(){throw Error('no future response')}});
  const q=compareProspects(prototypeLibrary(2),[0,1,0,1],v,3);
  assert.equal(q.neutral,0);assert(q.rival>0);assert(q.flat);
  assert(!compareProspects(prototypeLibrary(2),[0,1,0,null],v,3));
  assert(!compareProspects(prototypeLibrary(2),[0,1,0,1],[null,1,0],3));
  assert(!conditioned(prototypeIndex([]),[0,1,0,1],v,3));
  assert(!conditioned(prototypeLibrary(2),[0,1,0,1],v,3,{exclude:new Set(casesAt(2).map(t=>t.family))}));
});
test('A duplicated process cannot increase the vote and a held-out family supplies no prototype',()=>{
  const items=casesAt(3);
  const query=items=>conditioned(prototypeIndex(items),[0,1,0,1],[0,0,0],3,{exclude:new Set(['frame'])});
  const t=query(items);
  assert(t);assert.deepEqual(t,query(items.concat(items)));
  assert(!t.candidates.some(c=>c.supporters.some(t=>t.family==='frame')));
  assert(Math.abs(t.candidates.reduce((total,c)=>total+c.weight,0)-1)<1e-10);
});
function result(run,proposal,observed,override){
  const {q,s,positions}=run;
  const pixels=present(5,positions).rows;
  for(let i=0;i<observed;i++)pixels[0][2+i]=6;
  const input=override??proposal.choice.command;
  const event=transition(s,input,scan(pixels),'r4');
  return q.observe(event,input,proposal.proof);
}
test('A distinct cue can motivate an actual experiment after three identical measurements',()=>{
  for(const [n,verdict]of [[2,'rival'],[0,'neutral'],[1,'other']]){
    const r=prepareStudy(),{q,s}=r;
    const d=q.propose(s,act(3),[act(3),act(4,.99)],6,()=>false);
    assert.deepEqual(d.proof.values,[0,0,0,null]);
    assert.deepEqual(d.proof.signals,[0,2,0,2]);
    assert.deepEqual([d.proof.initial,d.proof.command],['3','4']);
    assert.equal(d.proof.neutral,0);assert.equal(d.proof.live,2);
    assert.equal(d.proof.forecast,d.proof.neutral);
    const v=result(r,d,n);
    assert.equal(v.effect,verdict);assert.equal(v.novel,n!==0);
    assert.equal(result(r,d,n),undefined);
    assert.equal(q.counts.read,1);
    const r2=prepareStudy();r2.q.history=q.history;
    const p=r2.q.propose(r2.s,act(4),undefined,5,()=>false).proof;
    assert.equal(p.total,1);
    assert.equal(p.forecast,verdict==='rival'?2:0);
  }
});
test('A missing observation, a replaced gesture or a terminal credit leave the lesson unconfirmed',()=>{
  for(const mode of ['omitted','different','terminal']){
    const r=prepareStudy(),{q,s}=r,d=q.propose(s,act(4),undefined,6,()=>false);
    const t=mode==='different'?result(r,d,2,{d:1}):q.observe(undefined,{d:4},d.proof,mode==='terminal');
    assert.equal(t.measured,false);
    assert.equal(q.history.size,0);
    assert.equal(q.counts.unread,1);
  }
});
test('The trial cannot replace a route, an expensive choice, a tried action or an imminent deadline',()=>{
  const {q,s}=prepareStudy();
  const propose=(a,b,n,prior=false)=>q.propose(s,a,[a,b],n,()=>prior);
  for(const d of [propose(act(3),act(4,.5),6),propose({...act(3),route:[3]},act(4),6),
    propose(act(3),act(4),2),propose(act(3),act(4),6,true)])
    assert(!d?.proof.changed);
  q.index=()=>prototypeIndex([]);
  assert(!propose(act(3),act(4),6));
});
test('A public sequence reaches the reasoner and is judged before the next frame is indexed',()=>{
  const g=player(),menus=[[2],[2],[3],[3],[3,4],[1]];
  let xs=[3,3,3,3,3];
  for(const [i,k]of [0,0,1,2,3].entries()){
    const d=g.decide(present(i,xs,menus[i]));
    const ticket=d.modeling.question.signalTest;
    if(i<4)assert(!ticket);
    else{assert(ticket.flat);assert.equal(ticket.live,2);assert.equal(ticket.neutral,0)}
    xs=shift(xs,k);
    g.feedback(present(i+1,xs,menus[i+1]));
  }
  assert.equal(g.modelReceipt().signalTest.effect,'neutral');
  assert.equal(g.report().factored.signalTests.read,1);
  assert(configuration('factoredsignaltests').signalTests);
  assert(!configuration('factoredorderedanalogies').signalTests);
  assert(!configuration('factoredsignaltestswithoutsignaltests').signalTests);
});test('A prospective audit reports opportunities without intervening in the original control',()=>{
  const pilot=prepareStudy(),same=prepareStudy();
  pilot.q.activity=activityCounts();
  const run=({q,s})=>q.propose(s,act(3),[act(3),act(4,.99)],6,()=>false);
  const d=run(pilot),control=run(same);
  assert.deepEqual(d,control);
  const f=pilot.q.activity;
  assert.equal(f.nominated,1);assert.equal(f.allowed,1);assert.equal(f.chosen,1);
  assert.equal(f.cheap,1);
  assert.deepEqual(result(pilot,d,2),result(same,control,2));
  assert.equal(f.liveVarying,1);assert.equal(f.observedVarying,1);
  assert.equal(f.couldExplain,1);assert.equal(f.outside,0);
  assert.deepEqual(pilot.q.history,same.q.history);
  const locked=prepareStudy(),p=locked.q;
  p.activity=activityCounts();
  const t=p.propose(locked.s,{...act(4),route:[4]},[act(4),act(3)],7,()=>false);
  assert(t);assert(!t.proof.changed);
  result(locked,t,0);
  assert.equal(p.activity.protected,1);assert.equal(p.activity.protectedMatch,1);
  assert.equal(p.activity.protectedMeasured,1);assert.equal(p.activity.protectedCorrect,1);
  assert.equal(p.activity.eligible,0);
  assert.equal(p.activity.original,1);
  assert.equal(p.activity.stable,1);
});
test('Shadow repeats conceal the remembered answer, record the opportunity once and never learn from it',()=>{
  for(const [value,mode]of [[0,'test'],[2,'test'],[3,'absent']]){
    const sample=prepareStudy(),{g,q,s}=sample;
    q.activity=activityCounts();
    const initial=act(4);
    for(const rows of g.records.values())for(const [i,r]of rows.entries())
      if(!r)rows[i]={ref:'older',value,count:1,conflict:false};
    assert(!q.propose(s,initial,undefined,7,()=>false));
    const a=q.prospective;
    assert(a);
    assert.equal(a.baseline,value);assert.equal(a.values[a.cell],null);
    assert.equal(a.forecast,0);assert.equal(a.live,2);
    assert(!a.refs.includes('older'));
    assert.equal(q.activity.original,0);assert.equal(q.activity.recovered,1);
    const e=mode==='test'?transition(s,initial.command,s,'r4'):undefined;
    q.observe(e,initial.command,undefined);
    q.observe(e,initial.command,undefined);
    const f=q.activity;
    assert.equal(f.tested+f.unmeasured,1);assert.equal(f.correct,Number(mode==='test'));
    assert.equal(f.repeat,Number(value===0));assert.equal(f.rightMore,Number(value===2));
    assert.equal(q.counts.issued,0);assert.equal(q.history.size,0);
  }
});
test('The diagnostic reuses the preceding policy, with an independent observation switch',()=>{
  const opts=configuration('factoredobservations');
  assert.equal(opts.observeStages,true);
  assert.deepEqual({...opts,observeStages:false},configuration('factoredenclosures'));
  assert.deepEqual({...opts,observeStages:false},configuration('factoredobservationswithoutdiagnosticcounts'));
});
