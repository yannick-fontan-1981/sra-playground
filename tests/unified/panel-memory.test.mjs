import test from 'node:test';
import assert from 'node:assert/strict';
import {checkPacket,trainingPacket} from '../../scripts/unified/panel.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

test('the exact training control is distinct from an unrelated edition with the same suffix',async()=>{
  const code='LS20',factorModules=['gsa/factors/agent.mjs'];
  for(const name of ['factoredroles','factoredverbs','factoredraw','factoredtrackedroles',
    'factoredtrackedroleswithoutrolegrounding']){
    const policy='counted-'+name;
    const memory=await trainingPacket(policy,code);
    const r={policy,code,factorModules,modules:digest(factorModules),memoryDigest:digest(memory)};
    checkPacket(r);
    if(name.startsWith('factoredtrackedroles')){
      const [{methods,...short}]=memory;
      assert(methods);
      assert.throws(()=>checkPacket({...r,memoryDigest:digest([short])}));
    }
  }
});
