// No target generation in the tests, including before the first freeze.
import test from 'node:test';
import assert from 'node:assert/strict';
import {opening,alternative,reunion} from '../../scripts/unified/continuity-examples.mjs';
import {conduct,verify} from '../../scripts/unified/continuity-trials.mjs';
import {origin,scores} from '../../scripts/unified/continuity-schedule.mjs';
import {structural} from '../../scripts/unified/continuity-structures.mjs';
import {marks} from '../../scripts/unified/continuity-draw.mjs';
import {session} from '../../scripts/unified/continuity-session.mjs';

test('structural checks ignore renaming and ordering but detect an added operation',()=>{
  const swapped={...alternative,moves:[...alternative.moves].reverse(),
    signals:alternative.signals.map(q=>({...q,contacts:[...q.contacts].reverse()}))};
  assert.equal(structural(swapped),structural(alternative));
  assert.notEqual(structural(alternative),structural(opening));
  assert.notEqual(structural(reunion),structural(opening));
});
test('the three abstract comparisons admit every pattern under any common appearance convention',()=>{
  for(const polarity of [[false,true],[true,false],[true,true],[false,false]]){
    const set=new Set();
    for(let c=0;c<4;c++)for(const n of [0,1])
      set.add(marks({order:[2,0,1],polarity},c,n).join());
    assert.equal(set.size,8);
  }
});
test('no access to the socket binding leaves two conflicting providers',async()=>{
  const view={...opening,signals:[...opening.signals,{...opening.signals[0],pin:10}]};
  const {episodes}=await session([{view,law:'steady'}],origin,{unlinked:true});
  assert.equal(episodes[0].report.stop,'missing-roles');
  assert.equal(episodes[0].actions.length,0);
});
test('all restarts, verifiers and withdrawals on the already exposed circuits',async()=>{
  const item=(v,law='steady')=>({views:[v],law});
  const tiny={train:{X:[[item(opening)]],Y:[[item(alternative,'overlap')]],Z:[[item(reunion,'recharge')]]},
    hold:[item(alternative),item(opening)],twins:[item(alternative,'overlap')]};
  const run=await conduct(tiny,1);
  const record=verify(tiny,JSON.parse(JSON.stringify(run)));
  assert.equal(record.rows.length,scores.length+15);
  for(const edits of Object.values(record.comparisons))assert.deepEqual(edits,[]);
  assert.deepEqual(record.records.cache.hits,[0,1,2]);
  const entry=record.rows[0].episodes[0];
  entry.report.receipts[0].success=!entry.report.receipts[0].success;
  assert.throws(()=>verify(tiny,record));
});
