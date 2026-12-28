import test from 'node:test';
import assert from 'node:assert/strict';
import {outcomes} from '../../scripts/unified/graduate-test.mjs';
import {timeline,assess} from '../../scripts/unified/success-history.mjs';

test('only a new terminal receipt crosses the reporting boundary',()=>{
  const reference=['t','a','b','c','d','e'].map((code,i)=>({code,levels:4,teacher:i===0,
    won:i===2?4:1,AN753:i===5?4:0}));
  const trials=reference.map(({code,levels},i)=>{
    const finished=![2,3].includes(i);
    return {code,levels,won:finished?levels:0,finished,state:finished?'WIN':'NOT_FINISHED'};
  });
  const summary=outcomes(reference,trials,[{code:'a'}]);
  assert.deepEqual(summary,{candidates:['d'],recovered:['e','t'],enrolled:['d','e'],lostGames:1,lostLevels:5});
  assert.throws(()=>outcomes(reference,trials.slice(0,-1),[]));
  trials[0].state='NOT_FINISHED';
  assert.throws(()=>outcomes(reference,trials,[]));
});

test('keep chronologies distinct from attribution, preserve empty waves and missing reviews',()=>{
  const entry={code:'a',tag:'wave',recordedAt:'2026-12-15',source:'rev',hash:'abc',policy:'mode',
    steps:13,levels:2};
  const record={tag:entry.tag,recordedAt:entry.recordedAt,source:entry.source,policy:entry.policy,
    candidates:['a'],recovered:[],examined:138,totals:{games:138},replay:['ok'],code:{files:2},enrolled:['a']};
  const empty={...record,tag:'zero',recordedAt:'2026-12-16',candidates:[],enrolled:[]};
  const q=timeline([entry],[],[empty,record]);
  assert.deepEqual(q.history.map(t=>[t.tag,t.count]),[['wave',1],['zero',1]]);
  assert.equal(q.enrolled[0].origin,'pending-review');
  assert.equal(q.enrolled[0].common,null);
  assert.equal(q.complete,0);
  assert.throws(()=>timeline([entry,entry],[],[]));
  assert.throws(()=>timeline([entry],[],[{...record,source:'earlier'}]));
  assert.throws(()=>timeline([entry],[],[{...record,recovered:['a']}]));
  assert.throws(()=>timeline([entry],[],[{...record,examined:137}]));
});

test('historical registrations cannot be silently promoted into fresh discoveries',()=>{
  const q=assess();
  assert(q.registered>=43&&q.history.some(t=>t.tag==='U203g'&&t.count===43));
  assert(q.enrolled.slice(0,43).every(t=>t.origin==='historical'));
  assert.equal(q.history.at(-1).count,q.registered);
  assert(q.both<=q.pooled&&q.both<=q.complete);
});
