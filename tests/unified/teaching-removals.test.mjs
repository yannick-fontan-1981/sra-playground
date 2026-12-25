import test from 'node:test';
import assert from 'node:assert/strict';
import {families,arms,individual,keyOf,removed,studentPolicy,neutral} from '../../scripts/unified/teaching-removals.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {trainingPacket,checkPacket} from '../../scripts/unified/panel.mjs';

import {agent,configuration} from '../../src/gsa/factors/agent.mjs';

const full='counted-factoredtransaction';
const factorModules=['gsa/factors/agent.mjs'];
const modules=digest(factorModules);

test('each intervention uses the original isolated student without revealing its name',()=>{
  assert.equal(individual.length,27);
  assert.equal(arms.length,34);
  assert.equal(new Set(arms.map(keyOf)).size,arms.length);
  for(const k of arms){
    for(const prefix of ['','counted-']){
      assert.equal(removed(prefix+keyOf(k)),k);
      assert.equal(studentPolicy(prefix+keyOf(k)),prefix+'factoredtransaction');
    }
  }
  assert.equal(studentPolicy(full),full);
  assert.throws(()=>studentPolicy('factoredmutemissing'));
  assert.throws(()=>neutral([{}],'all'));
});

test('each held-out group has a complete intervention inventory with no changes to other trees',async()=>{
  for(const f of read(evidence+'U61-role-priors.json.gz').folds){
    const code=f.test[0],packet=await trainingPacket(full,code);
    const before=digest(packet);
    for(const [group,fields] of Object.entries(families)){
      if(group!=='methods')assert.deepEqual(Object.keys(packet[0][group]).sort(),fields.slice().sort());
    }
    for(const k of arms){
      const policy='counted-'+keyOf(k);
      const expected=structuredClone(packet);
      for(const name of individual){
        const [group,field]=name.split('.');
        if(k!=='all'&&k!==group&&k!==name)continue;
        const empty={belief:.5,yes:0,no:0};
        if(group==='methods')expected[0].methods=empty;
        else expected[0][group][field]=empty;
      }
      const changed=neutral(packet,k);
      assert.deepEqual(changed,expected);
      assert.equal(digest(packet),before);
      const ticket={policy,code,modules,factorModules,memoryDigest:digest(changed)};
      assert.deepEqual(await trainingPacket(policy,code),changed);
      checkPacket(ticket);
      assert.doesNotThrow(()=>agent(configuration('factoredtransaction'),changed));
      if(k==='all')assert.throws(()=>checkPacket({...ticket,memoryDigest:before}));
    }
  }
});
