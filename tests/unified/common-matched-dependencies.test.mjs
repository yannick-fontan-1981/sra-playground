import assert from 'node:assert/strict';
import test from 'node:test';
import {carry,describeCarry} from '../../scripts/unified/matched-state.mjs';
import {profiles} from '../../scripts/unified/matched-dependencies.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
const fresh=()=>({evidence:new Map(),credits:new Map()});
const origin=()=>({...fresh(),continuity:{entry:{},episode:'local',floor:[7],
  restriction:{old:'o',now:'n',crossed:'obs',acceptsActor:false,episode:'local',
    conversions:[{before:'a',after:'b',entered:'one',used:'two'}]}}});
test('a crossed passage, an observed substitution and ordinary terrain are distinct',()=>{
  const a=origin(),keys=new Set();
  for(const {intervention:q} of Object.values(profiles)){
    const b=carry(a,fresh,q),x=describeCarry(b,digest,q);
    assert(!x.properties.includes('entry'));
    assert.equal(x.conditions.episode,q.gate||q.conversion);
    assert.equal(x.conditions.actor,q.gate?false:null);
    assert.equal(x.conditions.gate,q.gate);
    assert.equal(x.conditions.observed,Number(q.conversion));
    assert.equal(x.conditions.conversions,Number(q.conversion));
    assert.equal(x.tiles,Number(q.terrain));
    keys.add(x.continuity);
  }
  assert.equal(keys.size,8);assert.deepEqual(a,origin());
  assert.throws(()=>carry(a,fresh,{...profiles.joint.intervention,gate:1}));
});
test('a variation on an unobserved condition must not add a witness',()=>{
  const a=origin(),q=profiles.surface.intervention;
  a.continuity.restriction.conversions=[];
  const b=carry(a,fresh,q);
  assert.deepEqual(b,carry(a,fresh,profiles.neither.intervention));
  assert.equal(carry(fresh(),fresh,q).continuity.restriction,undefined);
});