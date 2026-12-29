import assert from 'node:assert/strict';
import test from 'node:test';
import {algebraSource} from '../../scripts/unified/algebra-source.mjs';
test('only named executables from the nested variation directory enter the autonomous process',()=>{
  for(const name of ['pulse','core','controllability','analogy','abstraction','situations','collection']){
    assert.equal(algebraSource('gsa/factors/variations/'+name+'.mjs'),true);
  }
  for(const name of ['program.json','settlement.mjs','answers.mjs','../case.mjs','pulse.mjs?query','core.mjs/x']){
    assert.equal(algebraSource('gsa/factors/variations/'+name),false);
  }
  for(const name of ['game.mjs','gsa/factors/data.json','scripts/unified/harness.mjs','gsa/teacher.mjs',
    'logos-engine/v6-native-runtime.ts','sic/agent.mjs','gsa/factors/other/order.mjs','gsa/factors/Agent.mjs'])
    assert.equal(algebraSource(name),false);
  for(const name of ['gsa/factors/agent.mjs','gsa/factors/finite-relations.mjs',
    'logos-engine/v6-native-observer.ts','gsa/world-schema.mjs'])assert.equal(algebraSource(name),true);
});
