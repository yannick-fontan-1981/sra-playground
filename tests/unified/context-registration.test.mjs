import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {recorder,references} from '../../src/gsa/factors/context-registration.mjs';
import {ConditionedForecasts,conditioned} from '../../src/gsa/factors/conditioned-forecasts.mjs';
import {labels} from '../../scripts/unified/context-lifetime.mjs';

const path=['role','meaning'];
function observe(dx=0,dy=0){
  const frame=Array.from({length:20},()=>new Array(20).fill(0));
  for(const [x,y,c]of [[3+dx,4,1],[12+dx,5+dy,2],[11+dx,16,3]])frame[y][x]=c;
  const s=scan(frame);
  const get=c=>s.objects.find(t=>t.color===c);
  return {s,claim:{subject:get(1),other:[get(2),get(3)]},c:{d:6,p:[3+dx,4]}};
}
test('register relative object structure independently of frame location and object order',()=>{
  const [a,b,c]=[observe(),observe(2),observe(2,1)];
  const read=t=>references(t.s,t.c,t.claim);
  assert.notEqual(read(a).object,read(b).object);
  assert.equal(read(a).relative,read(b).relative);
  assert.equal(read(a).effectors,read(b).effectors);
  assert.notEqual(read(a).effectors,read(c).effectors);
  b.claim.other.reverse();
  assert.equal(read(a).effectors,read(b).effectors);
});
test('a command can remain the same after an object has changed place',()=>{
  const index=recorder();
  const bind=t=>labels(index(t.s,[{c:t.c,claims:[t.claim]}]),0,0);
  const a=bind(observe()),b=bind(observe(0,2));
  assert.equal(a.gesture,b.gesture);
  assert.notEqual(a.effectors,b.effectors);
  assert.notEqual(a.visible,b.visible);
});
test('a stale signature cannot consume an answer, and one observation is consumed at most once',()=>{
  const note={after:1,at:0};
  const pending=new ConditionedForecasts({effectors:['effectors']});
  pending.remember(path,'local',{effectors:'A'},note);
  for(const [p,k,v]of [[path,'related','A'],[path,'local','B'],[['other'],'local','A']])
    assert.equal(pending.matches(p,k,{effectors:v},true).size,0);
  assert.equal(pending.matches(path,'local',{effectors:'A'}).get('effectors'),note);
  assert.equal(pending.matches(path,'local',{effectors:'A'},true).get('effectors'),note);
  assert.equal(pending.waiting.size,0);
  assert.throws(()=>pending.remember(path,'local',{},note));
});
test('one experience with several matching labels is counted once and conflicting messages suspend reuse',()=>{
  const a={after:1,at:2,absent:0};
  const p=new Map([['effectors',a],['relation',a]]);
  assert.equal(conditioned(.75,p,false),undefined);
  assert.equal(conditioned(.75,p,true).distinct,1);
  p.set('texture',{after:0,at:8,absent:0});
  assert.equal(conditioned(.75,p,true),undefined);
  p.set('texture',{after:0,at:8,absent:1});
  assert.equal(conditioned(.75,p,true).at,2);
  p.set('object',{after:.8,at:6,absent:0});
  const answer=conditioned(.75,p,true);
  assert.equal(answer.distinct,2);assert.equal(answer.expected,.8);
});
