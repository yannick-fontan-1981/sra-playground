import test from 'node:test';
import assert from 'node:assert/strict';
import {allocation,groups} from '../../scripts/unified/coexistence-withdrawals.mjs';
import {adaptive} from '../../scripts/unified/coexistence.mjs';
import {createCoexistence} from '../../src/gsa/knowledge/atlas/coexistence.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {development,machine} from '../../scripts/unified/indicator-world.mjs';

test('every interested term has one separate removal',()=>{
  const terms=Array.from({length:43},(_,i)=>'f'+i);
  assert.deepEqual(groups.flatMap(g=>allocation(terms,g)).sort(),terms.sort());
  assert.throws(()=>allocation(['all'],'all'));
});
test('reserving the end leaves the public budget unchanged, and no option is read from an image',()=>{
  for(const narrow of [false,true])for(const reserveTail of [false,true]){
    let t;
    const r=createCoexistence('relay',adaptive,{narrow,reserveTail,audit:(what,e)=>{t=e}});
    const c=new PublicLearner(r);
    const op=c.consider(machine(development()[0]).show());
    assert.deepEqual(t.start,initialEffort());
    assert.equal(t.details.motion.cap,narrow?24:32);
    assert.equal(t.details.placement.cap,32-t.details.motion.hold-t.details.field.hold-Number(reserveTail));
    assert(op);
    assert.equal(t.winner,'route');
  }
  assert.throws(()=>createCoexistence('pool',adaptive,{narrow:true}));
});
