import assert from 'node:assert/strict';
import {test} from 'node:test';
import {settings} from '../../scripts/unified/renewal-controls.mjs';
import {stocks} from '../../scripts/unified/endowment-study.mjs';
import {watched} from '../../scripts/unified/inquiry-study.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/inquiry.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {calculator} from '../../src/gsa/knowledge/common/endowment.mjs';

const list=[...stocks()];
const run=(i,arm)=>watched(list[i].create,()=>createInquiry(settings[arm]),new Map(),true);

test('specializing a quantity predicate respects the amount and role that change its effect',()=>{
  for(const law of ['spent','any','dependent','unrelated']){
    const m=measure(initialEffort());
    const specialized=calculator(m,true);
    const direct=calculator(measure(initialEffort(),{direct:true}));
    for(const held of [0,1,2,4])for(const exposed of [0,1]){
      if(exposed>held)continue;
      for(const available of [1,3]){
        const v=[available,held,1];
        assert.deepEqual(specialized(law,v,exposed),direct(law,v,exposed));
      }
    }
    assert.equal(specialized(law,[0,1,1],1),undefined);
    assert.equal(specialized(law,[1,0,1],1),undefined);
    assert(m.report().branches<=2);
  }
});
test('reusing a suffix still requires checking it under the observation actually returned',()=>{
  const a=run(17,'before'),b=run(17,'reuse');
  assert.equal(a.reason,'capacity');
  assert.equal(b.credit,true);
  assert(b.events.some(e=>e.details[0]?.validations>0));
  assert(b.events.at(-1).proof.cost.left.walks>0);
  assert.deepEqual(a.events.filter(t=>t.command).map(t=>t.command),
    b.events.slice(0,a.commands).map(t=>t.command));
});
test('two resource controls at the same width can recover a suppressed comparison',()=>{
  const a=run(32,'before'),b=run(32,'model');
  assert.equal(a.commands,0);assert.equal(b.credit,true);
  assert.equal(b.history,run(32,'direct').history);
  assert(b.events.every(t=>t.branches<=32));
  assert.equal(b.events[0].proof.decision.order[0],'confirmed');
});
