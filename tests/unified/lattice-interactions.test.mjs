import test from 'node:test';
import assert from 'node:assert/strict';
import {interaction,outcome,settings} from '../../scripts/unified/lattice-interactions.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';

test('the factorial covers each combination of the three withdrawals exactly once',()=>{
  assert.equal(new Set(settings).size,8);
  for(const [i,name]of settings.entries()){
    const cut=withdrawals(name),options=configuration(name);
    assert.equal(!cut.includes('gridframes'),!!(i&1));
    for(const k of ['registers','lattice','crossing'])assert.equal(options[k],!!(i&2));
    for(const k of ['glyphs','lexicon'])assert.equal(options[k],!!(i&4));
  }
});
test('a negative interaction can reflect redundancy even when no action path is worse',()=>{
  assert.equal(interaction([2,6,6,6]),-4);
  assert.equal(outcome([2,6,6,6]),'redundant');
  assert.equal(outcome([2,6,3,5]),'interference');
  assert.equal(outcome([0,0,1,6]),'synergy');
  assert.equal(outcome([1,3,4,6]),'complementary');
  assert.equal(outcome([1,3,1,3]),'independent');
  assert.equal(outcome([4,4,4,4]),'unchanged');
});
