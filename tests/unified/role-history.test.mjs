import {test} from 'node:test';
import assert from 'node:assert/strict';
import {episode,openings,distance} from '../../scripts/unified/history-world.mjs';
import {exercise,rules} from '../../scripts/unified/history-study.mjs';
import {createHistory} from '../../src/gsa/knowledge/atlas/role-history.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {fingerprint} from '../../scripts/unified/indicator-study.mjs';

const [a,b]=openings();

test('identical images and one silent command admit distinct second effects',()=>{
  const trials=['12','21','22'].map(k=>episode(a,k,36));
  const [s,t,u]=trials.map(v=>v.show());
  assert.deepEqual(s,t);assert.deepEqual(t,u);
  assert.deepEqual(Object.keys(s).sort(),['credit','frame','menu','remaining']);
  const d=exercise(a,'21',36,{},true);
  for(const v of trials)assert.deepEqual(v.send(d.commands[0]).frame,s.frame);
  const [p,q,r]=trials.map(v=>v.send(d.commands[1]).frame);
  assert.deepEqual(p,r);assert.notDeepEqual(p,q);
  assert.equal(d.log[1].before.application.role,1);
  assert.equal(d.log[1].after.reply.history.status,'arrival');
});

test('observation is sealed before feedback, including a revised bound on the necessary history',()=>{
  const value=exercise(a,'12',36,{},true);
  assert(value.credit);
  for(const t of value.log)assert.equal(t.seal,fingerprint(t.before));
  assert.equal(value.log[2].before.application.prediction,0);
  assert(value.log[2].after.reply.history.contrary);
  assert.equal(value.log[2].after.reply.history.width,2);
  assert.deepEqual(value.log[3].before.application.word,[1,2]);
  assert.equal(value.log[4].before.application.prediction,1);
  assert(!value.log.at(-1).after.reply.measured);
  assert(!value.log.at(-1).after.reply.history);
  assert.equal(value.memory.version,1);
  assert.equal(exercise(b,'2',12).memory,undefined);
});

test('reusing a geometric exclusion and checking the remaining path conserve separate resources',()=>{
  assert(exercise(a,'112',36).credit);
  assert(!exercise(a,'112',36,{reuseExclusion:false}).credit);
  assert(!exercise(a,'112',36,{noReuse:true}).credit);
  const r=exercise(a,'12',36,{withdraw:['reasoning.induction.context']});
  assert.equal(r.lack,'no-context-induction');
});

test('limiting the lifetime of an address and looking ahead are alternative remedies',()=>{
  for(const allowStale of [false,true])for(const coverHistory of [false,true]){
    const r=exercise(a,'222',36,{allowStale,coverHistory});
    assert.equal(r.credit,!allowStale||coverHistory);
    assert.equal(r.spent.probes,12);
    assert(r.peak<=32);
    if(!r.credit)assert.equal(r.lack,'no-experiment-budget');
  }
});

test('the same role history transfers between different movement graphs',()=>{
  for(const rule of rules){
    const learned=exercise(a,rule,36);
    const options={historyEvidence:learned.memory};
    assert(learned.credit&&learned.memory);
    const snapshot=structuredClone(learned.memory);
    const n=distance(b)*rule.length;
    const t=exercise(b,rule,n,options),d=exercise(b,rule,n,{...options,direct:true});
    assert(t.credit&&d.credit);
    assert.deepEqual(t.commands,d.commands);
    assert.equal(t.commands.length,n);
    assert.deepEqual(learned.memory,snapshot);
  }
});

test('a counterexample removes the imported justification and permits a local reconstruction',()=>{
  const historyEvidence=exercise(a,'12',36).memory;
  const r=exercise(b,'22',18,{historyEvidence},true);
  assert(r.credit&&r.removed===1);
  assert(r.log.some(t=>t.after.reply.history?.removed));
  assert(!exercise(b,'22',18,{historyEvidence,holdHistory:true}).credit);
  assert.throws(()=>createHistory({historyEvidence:{...historyEvidence,name:'supplied'}}));
  assert.throws(()=>createHistory({historyEvidence:{version:1,evidence:[{past:[0,1,0],effect:1}]}}));
  assert.throws(()=>createHistory({historyEvidence:{version:1,evidence:[{past:[0,1,2],effect:1,id:4}]}}));
});

test('an actual command outside the offered experiment and a reset cannot teach that experiment',()=>{
  const world=episode(a,'22',36);
  const historyEvidence=exercise(a,'12',36).memory;
  const api=new PublicLearner(createAddressReader({inferHistory:true,historyEvidence}));
  const p=api.consider(world.show());
  assert(p.proof.interaction.source);
  const command={d:6,p:[0,0]};
  const committed=api.commit(command);
  assert.equal(committed.interaction,undefined);
  assert.equal(api.receive(world.send(command)).history,undefined);
  api.boundary({host:'reset'});
  const after=api.consider(world.show());
  assert.equal(after.proof.interaction.source,0);
});
