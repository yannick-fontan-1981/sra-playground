import assert from 'node:assert/strict';
import {test} from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {games} from '../../scripts/unified/transport-transfer.mjs';

const pairs=[['creditagreement','sharedobligations'],['returnjoint','sharedrecovery']];
test('Transport can be removed from either arm without changing another option',()=>{
  for(const [base,actual] of pairs){
    const first=configuration('factored'+base),second=configuration('factored'+actual);
    assert.equal(first.exclusive,undefined);
    assert.equal(first.continueDistribution,undefined);
    assert.deepEqual(second,{...first,exclusive:{prefer:true,rankRoute:false},continueDistribution:true});
    assert.deepEqual(configuration('factored'+actual+'withoutexclusiveresumewitness'),first);
    assert.deepEqual(configuration('factored'+actual+'withoutexclusive'),{...first,continueDistribution:true});
    assert.deepEqual(configuration('factored'+actual+'withoutresumewitness'),{...first,exclusive:second.exclusive});
  }
});
test('The four common-engine policies receive the same excluded-family training packet',async()=>{
  for(const code of games){
    let expected;
    for(const policy of pairs.flat()){
      const id=digest(await trainingPacket('counted-factored'+policy,code));
      expected??=id;
      assert.equal(id,expected);
    }
  }
});
