import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {archive,validate,verify,compare,segments} from '../../scripts/unified/readiness/coverage.mjs';
import {audit} from '../../scripts/unified/readiness/relay.mjs';
const data=JSON.parse(gunzipSync(readFileSync(archive)));
const group=n=>data.items.filter(x=>x.arm===n).map(x=>x.result);

test('all paired starts, manifests, instruction fingerprints and credit ledgers',()=>{
  const {cases,commands,sessions,totals:t,comparisons:c,checks}=verify(data);
  assert.deepEqual([cases,commands,sessions],[320,49104,401]);
  assert.equal(c.meter.history.identical,40);
  assert.equal(c.restart.active.identical,40);
  assert.deepEqual([t.active.partial,t.active.closed,t.active.full],[17,232,35]);
  assert.deepEqual([t.decline.H.actions,t.decline.H.credits],[416,0]);
  assert.equal(checks.initial.length,0);
  assert.equal(checks.tight.length,4);
});
test('a missing arm or false room invalidates comparison before scoring',()=>{
  assert.throws(()=>validate({...data,items:data.items.slice(1)}));
  const room={...data.room,manifest:{...data.room.manifest,listing:[]}};
  assert.throws(()=>validate({...data,room}));
  const wrong={...data.index,receipts:[...data.index.receipts].reverse()};
  assert.throws(()=>validate({...data,index:wrong}));
});
test('no fresh probes, retroactive grant, new image or extra credit at a late switch',()=>{
  const d=group('decline').find(r=>r.code==='DICO');
  assert.equal(d.hand.balance.probes,0);
  for(const alter of [
    x=>x.hand.balance.probes++,x=>x.hand.remaining++,x=>x.hand.clock++,
    x=>x.hand.received=x.opening,x=>x.hand.first.request.actionId=1,
    x=>x.receipts.find(t=>t.lack).credit=true,
    x=>x.receipts.find(t=>t.who==='H').prior=0,
    x=>x.proof.reached.pop()
  ]){
    const row=structuredClone(d);alter(row);
    assert.throws(()=>audit('decline',row));
  }
});
test('gross gains and losses survive a negative balance and unreachable levels cost no gestures',()=>{
  const p=group('active'),q=group('credit');
  const r=compare(p,q),s=segments(p,q);
  assert.deepEqual([r.added,r.lost,r.newGames.length,r.lostGames.length],[9,59,3,10]);
  assert.deepEqual([r.firstPlus,r.downstreamPlus,r.firstMinus,r.downstreamMinus],[3,6,11,48]);
  assert.deepEqual(s.lost,{levels:59,prior:2079,current:496,attempts:[59,11]});
  assert.deepEqual(s.added,{levels:9,prior:20,current:481,attempts:[3,9]});
  assert.deepEqual(s.both,{levels:190,prior:4150,current:4292,attempts:[190,190]});
  assert.throws(()=>compare(p,[{...q[0],seed:q[0].seed+1},...q.slice(1)]));
});
