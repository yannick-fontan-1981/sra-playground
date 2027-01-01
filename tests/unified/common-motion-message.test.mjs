import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptMotion,availableMotion,bindMotion} from '../../src/gsa/knowledge/common/motion-message.mjs';
import {canonical} from '../../src/gsa/knowledge/common/knowledge.mjs';
const sign=7;
function situation(){
  const rule={axial:true,translation:true,permute:false,from:[1,0],to:[2,0]};
  const token={id:canonical(rule),actor:1,source:2,support:2,sign};
  return {current:{m:{g:{tones:[9,7]},version:0},report:{laws:[[],[rule]]},precedents:[token]},
    applied:[{actor:1,source:2,support:2,law:token.id,applied:true}]};
}
const read=({current,applied})=>availableMotion(current,applied);
test('a measured relation follows an observable participant, independently of reader order',()=>{
  const t=situation(),m=read(t);
  assert.deepEqual(m.population,[7,9]);
  assert.equal(m.effects.length,1);
  assert.deepEqual(bindMotion(m,[7,9],new Map()),[{sign,rule:t.current.report.laws[1][0]}]);
  assert.deepEqual(bindMotion(m,[9,7],new Map()),bindMotion(m,[7,9],new Map()));
  assert(!bindMotion(m,[7,7],new Map()).length);
  assert(!bindMotion(m,[7,2],new Map()).length);
  assert(!bindMotion(m,[7,9],new Map([[7,{}]])).length);
  assert.throws(()=>{m.effects[0].initial=-1});
});
test('an inapplicable, unpaid, stale or contested assignment cannot be offered to a peer',()=>{
  for(const mutate of [
    t=>t.applied[0].source++,t=>t.applied[0].support=0,t=>t.applied[0].applied=false,
    t=>t.current.precedents=[],t=>t.current.m.version=1,t=>t.current.m.g.tones.reverse(),
    t=>t.current.report.laws[1].push({}),t=>t.current.report.laws[1][0].to[0]=0]){
    const t=situation();mutate(t);
    assert.deepEqual(read(t),{population:[],effects:[]});
  }
});
test('the same-universe message has neither absolute locators nor an action channel',()=>{
  const v=read(situation());
  for(const mutate of [
    t=>t.source='earlier',t=>t.x=2,t=>t.population=[7,7],t=>t.population=[9,7],
    t=>t.effects[0].priority=1,t=>t.effects[0].level=3,t=>t.effects[0].sign=0,
    t=>t.effects[0].initial=0,t=>t.effects[0].final=1,t=>t.effects[0].range=1,
    t=>t.effects[0].area=65,t=>t.effects.push({...t.effects[0]})]){
    const t=structuredClone(v);mutate(t);
    assert.throws(()=>acceptMotion(t));
  }
});