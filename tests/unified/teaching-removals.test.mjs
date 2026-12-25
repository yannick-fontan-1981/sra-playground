import test from 'node:test';
import assert from 'node:assert/strict';
import {families,arms,combine,individual,keyOf,removed,studentPolicy,neutral} from '../../scripts/unified/teaching-removals.mjs';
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
test('combined removals and their complements intervene on disjoint sets of learned premises',async()=>{
  const code=read(evidence+'U61-role-priors.json.gz').folds[0].test[0];
  const packet=await trainingPacket(full,code);
  const expected=neutral(neutral(packet,'sites'),'roles');
  const name=combine(['roles','sites']);
  assert.equal(name,combine(['sites','roles']));
  assert.deepEqual(await trainingPacket(name,code),expected);
  assert.equal(studentPolicy('counted-'+name),full);
  const retained=await trainingPacket(combine(['roles','sites'],'keep'),code);
  const flat=await trainingPacket(combine(['all'],'flat'),code);
  for(const k of individual){
    const [g,i]=k.split('.');
    const value=p=>g==='methods'?p[0].methods:p[0][g][i];
    const baseline=value(packet),prior=value(flat);
    const target=['roles','sites'].includes(g);
    assert.deepEqual(value(target?retained:expected),baseline);
    assert.deepEqual(value(target?expected:retained),{belief:.5,yes:0,no:0});
    const {yes,no,belief}=baseline;
    assert.deepEqual(prior,{yes,no,belief});
  }
  assert.throws(()=>combine(['roles','roles.reached']));
  assert.throws(()=>removed('factoredomitunknown'));
  assert.throws(()=>removed('factoredkeeprolesplussitesplusall'));
  assert.throws(()=>removed('factoredflatsitesplusroles'));
  assert.throws(()=>combine([]));
  for(const policy of [name,combine(['all'],'flat'),combine(['sites','roles'],'keep')]){
    const values=await trainingPacket(policy,code);
    checkPacket({policy,code,modules,factorModules,memoryDigest:digest(values)});
    assert.throws(()=>checkPacket({policy,code,modules,factorModules,memoryDigest:digest(packet)}));
  }
});

test('withdraw any one group of lessons or its complement without changing the deployed policy',async()=>{
  const code=read(evidence+'U61-role-priors.json.gz').folds[0].test[0];
  const base='factoredcontext';
  const original=await trainingPacket(base,code);
  const empty=await trainingPacket('factoredneutralallatcontext',code);
  for(const name of Object.keys(original[0])){
    for(const mode of ['only','except']){
      const policy='factoredneutral'+mode+name+'atcontext';
      assert.equal(studentPolicy(policy),base);
      const packet=neutral(original,removed(policy));
      for(const k of Object.keys(original[0])){
        const strip=(k===name)===(mode==='only');
        assert.deepEqual(packet[0][k],(strip?empty:original)[0][k]);
      }
      if(name==='transport'){
        assert.deepEqual(await trainingPacket(policy,code),packet);
        checkPacket({policy,code,modules,factorModules,memoryDigest:digest(packet)});
      }
    }
  }
  assert.throws(()=>neutral(original,removed('factoredneutralonlymissingatcontext')));
  assert.deepEqual(original,await trainingPacket(base,code));
});

test('combine distinct lesson groups without leaking their identities or changing the policy',async()=>{
  const code=read(evidence+'U61-role-priors.json.gz').folds[0].test[0];
  const original=await trainingPacket('factoredoutcome',code);
  const empty=await trainingPacket('factoredneutralallatoutcome',code);
  for(const mode of ['only','except']){
    const policy='factoredneutral'+mode+'effectsplusrolesplussitesatoutcome';
    assert.equal(studentPolicy(policy),'factoredoutcome');
    const packet=await trainingPacket(policy,code);
    for(const k of Object.keys(original[0])){
      const inside=['effects','roles','sites'].includes(k);
      assert.deepEqual(packet[0][k],(inside===(mode==='only')?empty:original)[0][k]);
    }
    checkPacket({policy,code,modules,factorModules,memoryDigest:digest(packet)});
  }
  for(const k of ['rolesplusroles','sitesplusroles','effectsplusmiss','plusroles'])
    assert.throws(()=>neutral(original,removed('factoredneutralonly'+k+'atoutcome')));
  assert.deepEqual(original,await trainingPacket('factoredoutcome',code));
});
