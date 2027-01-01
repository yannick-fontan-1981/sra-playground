import assert from 'node:assert/strict';
import test from 'node:test';
import {settings as f11} from '../../scripts/unified/secondary-relay.mjs';
import {settings,arms,execute} from '../../scripts/unified/term-relay.mjs';
import {policies} from '../../scripts/unified/term-study.mjs';
import {steeringTrial} from '../../scripts/unified/steering-relay.mjs';
import {allocate,conditions} from '../../src/gsa/knowledge/common/initiative.mjs';
import {accept,steering} from '../../src/gsa/knowledge/common/steering.mjs';

test('the relay changes the source, not the support or the right to resume',async()=>{
  assert.deepEqual(settings,{...f11,arms,entry:'term-inquiry',prefix:'U814b',policy:policies.model});
  assert.deepEqual(settings.policy,{...f11.policy,expression:{indexed:true},terms:{}});
  assert.deepEqual(arms,['single','guarded','immediate','either','late']);
  assert.throws(()=>steeringTrial(arms,settings.policy,null,'inherited'));
  await assert.rejects(execute('near',null),assert.AssertionError);
});
test('two observable grounds of admission are tested separately and jointly',()=>{
  for(const solo of [null,1,2])for(const horizon of [1,5])for(const soon of [false,true])
    for(const exposure of [0,1])for(const contact of [null,1]){
      const p={steps:Array(horizon).fill({d:1}),basis:[{contact}],exposure,
        info:[{in:soon?1:3}],ending:solo==null?undefined:{agents:Array(solo).fill(1),mirrors:[],threats:[]}};
      const e=steering(p);
      assert.equal(accept(e,'immediate').defer,allocate(conditions(p),'immediate').defer);
      assert.equal(accept(e,'either').defer,accept(e,'single').defer&&accept(e,'immediate').defer);
      assert.equal(accept(e,'guarded').defer,!!exposure&&contact==null&&(soon||horizon>=3));
      const shadow=steering({...p,steps:Array(horizon).fill({d:4}),actor:11,command:'anything'});
      assert.deepEqual(shadow,e);
    }
});
test('a present but uninstrumented project does not manufacture an early reading',()=>{
  const e=steering({steps:[{d:4}],basis:[{}],exposure:1,info:[{in:3}]});
  assert(!e.immediate&&!e.window.readings.length);
  assert.equal(accept(e,'either').defer,accept(e,'single').defer);
  assert(!steering().window.present);
});