import assert from 'node:assert/strict';
import test from 'node:test';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {landmarks} from '../../src/gsa/factors/role-bearer.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {ContactHistory,roleFeatures,sideEffects,inferSideEffect} from '../../src/gsa/factors/contact-history.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {grade} from '../../scripts/unified/contact-forecasts.mjs';

function board(position,objects=[],actor=5,background=0){
  const rows=Array.from({length:15},()=>Array(21).fill(background));
  for(const [x,y,color]of objects)for(let y0=0;y0<3;y0++)for(let x0=0;x0<3;x0++)rows[3*y+y0][3*x+x0]=color;
  rows[position[1]*3+1][position[0]*3+1]=actor;
  return emblems(tiles({w:21,h:15,rows},3,[0,0]));
}
function locate(m,p){
  const tag=m.at(p).fragments.find(f=>f.tone===5).tag;
  return landmarks({d:3,phase:[0,0],tracked:{tag}},{fragments:new Map()});
}
test('Local, remote and next-in-line returns are linked to the proposed displacement',()=>{
  const p=[1,1],m=board(p,[[2,1,3]]),marks=locate(m,p),h=new ContactHistory();
  assert.equal(h.anticipate(m,marks,6),undefined);
  const {trial,view}=h.question(m,marks,4);
  assert.deepEqual(trial.p,p);
  assert.equal(view.local.rare,true);
  assert.deepEqual(view.time,{});
  assert.equal(h.records.length,0);
  const target=board([2,1],[[3,1,3]]);
  const noExtra=sideEffects(m,board([2,1]),trial);
  assert.deepEqual(noExtra.facts,{extra:false,beyond:false,remote:false});
  assert.deepEqual(h.receive(target).facts,{extra:true,beyond:true,remote:false});
  assert.equal(h.records.length,1);
  assert.equal(h.receive(target),undefined);
  assert.equal(h.anticipate(target,marks,3).view.local.vacant,true);
  const follow=h.question(target,marks,4);
  assert.equal(follow.view.time.repeat,true);
  assert.equal(follow.view.time['after.beyond'],true);
  assert.deepEqual(h.receive(board([2,1],[[3,1,3],[6,4,4]])).facts,
    {extra:true,remote:true,beyond:false});
  h.interrupt();
  assert.equal(h.last,undefined);
  assert.equal(h.records.length,2);
  assert.equal(sideEffects(m,{...target,phase:[1,0]},trial),undefined);
});
test('Translation, quarter-turn and relabeling preserve the local question',()=>{
  const a=board([2,1],[[3,1,7],[2,2,1]]);
  const b=board([4,2],[[4,3,9],[3,2,6]],8,2);
  const features=roleFeatures(a,{p:[2,1],d:4});
  assert.deepEqual(features,roleFeatures(b,{p:[4,2],d:2}));
  assert.equal(JSON.stringify(features).includes('tone'),false);
  const view=roleFeatures(a,{p:[0,0],d:3});
  assert.deepEqual(view.local,{exists:false});
  assert.deepEqual(roleFeatures(a,{p:[2,1],d:0}),undefined);
});
test('Conflicting evidence can retract an inferred rule. A new event is never its own training case',()=>{
  const row=(ref,rare,extra)=>({ref,view:{local:{rare}},facts:{extra}});
  const cases=[row(1,true,true),row(2,false,false),row(3,true,true),row(4,false,false)];
  const infer=()=>inferSideEffect(cases,'extra',['local']);
  const {answer,rule}=infer();
  assert.equal(rule.width,1);
  assert.equal(answer({local:{rare:true}}),true);
  assert.equal(answer({local:{rare:false}}),false);
  assert.equal(answer({local:{}}),undefined);
  cases.push(row(5,true,false));
  assert.equal(infer().answer({local:{rare:true}}),undefined);
  assert.equal(answer({local:{rare:true}}),true);
  assert.throws(()=>inferSideEffect(cases,'score',['local']));
  assert.throws(()=>inferSideEffect(cases,'beyond',['local'],4));
  const first=cases.map((r,i)=>({...r,serial:1,at:i+1}));
  const scores=grade([{episodes:[[...first,...first.map(t=>({...t,serial:2}))]]}],{one:[['local']]});
  assert.equal(scores.extra.one.read,2);
  assert.equal(scores.extra.one.hits,0);
});
test('Every arm uses the same frozen development returns and both simple comparators on its own forecast set',()=>{
  const a=read('docs/unified/evidence/U616a-observed.json.gz');
  const b=read('docs/unified/evidence/U616b-forecasts.json.gz');
  assert.equal(a.hash,digest(a.rows));
  assert.equal(b.input,a.hash);
  assert.equal(a.rows.length,40);
  assert.equal(a.rows.filter(r=>r.episodes.flat().some(x=>x.facts)).length,18);
  for(const [k,values]of Object.entries(b.results)){
    for(const t of Object.values(values)){
      assert.equal(t.events,4625);
      assert.equal(t.events,t.sparse+t.uniform+t.unexplained+t.limited+t.fit);
      assert.equal(t.corrected-t.damaged,t.hits-t.last);
      assert(t.hits<=t.read&&t.read<=t.fit);
      assert(t.worst<=512);
    }
    const t=values.mixed;
    assert.deepEqual(b.byWorld.map(q=>q.source),a.rows.map(q=>q.source));
    for(const field of Object.keys(b.byWorld[0].metrics[k]))
      assert.equal(b.byWorld.reduce((n,r)=>n+r.metrics[k][field],0),t[field]);
    assert.deepEqual([t.read,t.hits,t.last,t.majority],{
      extra:[1135,1016,840,764],remote:[673,599,586,552],beyond:[1229,1126,967,932]}[k]);
  }
});
