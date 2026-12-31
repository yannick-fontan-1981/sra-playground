import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInquiry} from '../../src/gsa/knowledge/common/inquiry.mjs';
import {transfer,calculator,effect} from '../../src/gsa/knowledge/common/endowment.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {stocks,arms,memory,mixed} from '../../scripts/unified/endowment-study.mjs';
import {watched} from '../../scripts/unified/inquiry-study.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
const list=[...stocks()];
function run(i,arm='model',factory=createInquiry){
  return watched(list[i].create,()=>factory(arms[arm]),new Map(),true);
}
test('the learned relation carries evidence, never the trigger or action',()=>{
  assert.equal(transfer(memory).kind,'dependent');
  assert.equal(transfer(mixed).kind,'unrelated');
  assert.throws(()=>transfer({...memory,start:1}));
  assert.throws(()=>transfer({...memory,evidence:{positive:1,negative:0}}));
  assert.throws(()=>createInquiry({resources:{memory,firstCommand:{d:6}}}));
  assert.equal(list.length,48);
});
test('release cannot finance its own precondition and uncertainty is preserved',()=>{
  const x={vector:[0,1,0],states:[0,0],links:[1,0]};
  const calc=calculator(measure(initialEffort()));
  assert.equal(effect(x,0,'dependent',calc),undefined);
  const y={...x,vector:[1,1,0]};
  assert.deepEqual(effect(y,0,'dependent',calc).vector,[1,0,1]);
  assert.deepEqual(effect(y,1,'dependent',calc).vector,[0,1,1]);
  assert.equal(effect(y,0,'exclude-linked',calc),y);
  assert.deepEqual(effect(y,0,'spent',calc).vector,[0,1,1]);
  assert.deepEqual(y.links,[1,0]);
});
test('same opening, different outcomes, only one of them renews',()=>{
  const [p,q,s]=[0,3,6].map(i=>run(i));
  assert.equal(new Set([p,q,s].map(t=>t.opening)).size,1);
  const [a,b,c]=[p,q,s].map(r=>r.events[0]);
  assert.deepEqual(a.command,b.command);
  assert.deepEqual(a.command,c.command);
  assert.deepEqual(a.updates[0].matched,['dependent']);
  assert.equal(b.updates[0].revision,'suspend-analogy');
  assert.equal(c.updates[0].refused,true);
  assert.equal(p.credit,true);
  assert.equal(q.credit,false);
  assert.equal(s.credit,false);
  assert.equal(run(0,'cold').credit,false);
});
test('a refusal can be recovered under a longer horizon',()=>{
  const a=run(8);
  assert.equal(a.events[0].updates[0].withdrawn,true);
  assert.equal(a.events[1].details[0].transferred,null);
  assert.notDeepEqual(a.events[0].command,a.events[1].command);
  assert.equal(a.credit,true);
  assert.equal(run(8,'isolated').credit,false);
  assert.equal(run(8,'withdrawn').commands,0);
});
test('same connection without the inventory proposer or recommendations',async()=>{
  const {createCommon,receipt}=await detached('inquiry');
  assert(!Object.keys(receipt).some(t=>/inventory-reader|protect-schedule/.test(t)));
  for(const i of [0,1,8]){
    const original=run(i,'model',createCommon);
    for(const key of ['direct','permuted']){
      const twin=run(i,key);
      assert.equal(original.history,twin.history);
      assert.deepEqual(original.events.map(t=>t.updates),twin.events.map(t=>t.updates));
    }
  }
});
