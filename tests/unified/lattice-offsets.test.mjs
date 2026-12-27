import test from 'node:test';
import assert from 'node:assert/strict';
import {audit,settings} from '../../scripts/unified/lattice-offsets.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {selection} from '../../scripts/unified/lattice-variants.mjs';

test('alternate origin settings form a factorial independent from lattice, planning and lexicon exposure',()=>{
  const {noTileOrigin,noDepartureOrigin,...rest}=configuration('factoredregisters');
  for(const [arm,policy]of settings.entries()){
    const {noTileOrigin:staticOff,noDepartureOrigin:motionOff,...group}=configuration(policy);
    assert.deepEqual(group,rest);
    const origins={staticOff,motionOff,fitted:8,nonzero:2,attempts:5,possible:4,refined:motionOff?0:2};
    const row={learning:{gridAudit:{origins,withhold:false}}};
    assert.deepEqual(audit(row,arm),origins);
    assert.throws(()=>audit(row,3-arm));
    if(motionOff){origins.refined++;assert.throws(()=>audit(row,arm))}
    origins.nonzero=9;
    assert.throws(()=>audit(row,arm));
  }
});

test('the transformed rectangular contrast is frozen to the earlier measured impacts',()=>{
  const selected=selection();
  assert.equal(selected.length,11);
  assert.equal(new Set(selected).size,selected.length);
});
