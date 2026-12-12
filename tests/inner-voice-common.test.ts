import test from 'node:test';
import assert from 'node:assert/strict';
import { review, repeat, consumes } from '../src/sic/inner-voice-common.ts';
import { review as original, repeat as redundancy } from '../docs/diagnostics/inner-voice/iv03/common.mjs';

test('observer preserves IV-03 across unknown, untested, partial and already handled cases', () => {
  for (const premise of [true, null, false]) for (const tested of [true, null, false])
    for (const witness of [true, null, false]) for (const handled of [true, false]) {
      const c = { premises: { premise }, claims: [{id:'x',needs:[],tested:true,witness:true},
        {id:'y',needs:['premise'],tested,witness}], goal:'y',boundary:true,handled };
      assert.deepEqual(review(c), original(c));
      const r = { repeated: tested, comparable: premise, terminal: handled ? null : 'b', tried: ['a'], gain: witness };
      assert.deepEqual(repeat(r), redundancy(r));
    }
});
test('citation, read and earlier confirmed version are each necessary', () => {
  const read = {session:'s', scope:'s1', subject:'x', property:'p', version:'v1',before:'b',after:'a'};
  const fact = {...read,order:4,verdict:'confirmed' as const};
  assert.ok(consumes(fact,read,'s',5,['a']));
  for (const k of Object.keys(read)) assert.ok(!consumes(fact,{...read,[k]:'other'},'s',5,['a']));
  assert.ok(!consumes(fact,read,'s',4,['a']));
  assert.ok(!consumes(fact,read,'t',5,['a']));
  assert.ok(!consumes(fact,read,'s',5,[]));
  assert.ok(!consumes({...fact,verdict:'unknown'},read,'s',5,['a']));
});

import { voiceLinks } from '../src/sic/inner-voice-common.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';
test('links exist only while the matching consumer and unique source are present', () => {
  const read = {session:'s', scope:'s1', subject:'x', property:'p', version:'v1',before:'b',after:'a'};
  const fact = {...read,order:4,verdict:'confirmed' as const};
  const source = {voice:{session:'s', action:4, level:1, selected:'b', returned:'a', fact, command:1}};
  const consumer = {voice:{session:'s', action:5, level:2, selected:'a', returned:'z',read, command:2},
    choice:{evidence:['a']}};
  const resolve = voiceLinks([source,consumer]);
  assert.deepEqual(resolve(source.voice).usedAt, [{level:2,action:5}]);
  assert.deepEqual(resolve(consumer.voice).source, {level:1,action:4});
  assert.equal(voiceLinks([source])(resolve(source.voice)).usedAt, undefined);
  assert.equal(voiceLinks([source,source,consumer])(consumer.voice).source, undefined);
  assert.equal(voiceLinks([source,{...consumer,choice:{evidence:[]}}])(source.voice).usedAt, undefined);
});
test('a suspension without any ticket is scoped to the stop and disappears on resumption', () => {
  const history = new ResolutionHistory();
  const suspension = {suspended:true,question:'Is this still the frame I chose?'};
  history.recordStop('s',1,'no_admissible_prefix',undefined,suspension);
  assert.deepEqual(history.within('s')[0]?.suspension,suspension);
  assert.deepEqual(history.within('s')[0]?.timeline,[]);
  assert.equal(history.within('s')[0]?.actions,0);
  assert.deepEqual(history.within('other'),[]);
  history.observe({sessionId:'s',sequence:1,level:1,completed:false,command:2});
  assert.equal(history.within('s')[0]?.suspension,undefined);
});

import { selectionReference } from '../src/sic/inner-voice-common.ts';
test('A continuation needs its own preceding observation, never the one at the start of the plan', () => {
  const first='session:epoch:5:revision:45:frame:aaaa', next='session:epoch:5:revision:46:frame:abcd';
  const at=(index:number,ref?:string)=>selectionReference({nextIndex:index,resolutionEvidence:{
    execution:{index,id:'sic-plan:'+first}},outcome:{observationRef:ref}});
  assert.equal(at(0),first);
  assert.equal(at(1),undefined);
  assert.equal(at(1,first),undefined);
  assert.equal(at(1,next),next);
  assert.equal(at(1,next.replace('session','another')),undefined);
  assert.equal(at(1,next.replace('epoch:5','epoch:6')),undefined);
});
