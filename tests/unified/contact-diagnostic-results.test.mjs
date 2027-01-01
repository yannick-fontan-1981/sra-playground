import assert from 'node:assert/strict';
import test from 'node:test';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {auditExperiment} from '../../scripts/unified/contact-diagnostic-results.mjs';

function example(){
  const state=n=>({agents:[n],turn:0,mirrors:[],threats:[],bridges:[],crates:[1]});
  const from=state(2),to=state(3),observation=identify(from),image=[identify(to),observation];
  const cost=(n=0)=>({spent:{probes:n,investigations:0}});
  const command={d:4};
  const proof={cost:cost(),command,
    requests:[{id:'i',test:'compare-contact',information:{alternatives:2}}],
    attempts:[{effectQuery:{resumed:true,alternatives:2}}],
    forecasts:[{change:'pooled-contact',from,ways:[{state:from,models:[0]},{state:to,models:[1]}]}],
    project:{constraint:'discriminate-motion',exercise:false,furtherTest:true,steps:[command],
      scope:['i'],done:[[]],basis:[{image}],measurement:{before:2,after:1}}};
  const event={proof,applied:{cost:cost(1)},review:{credit:false,reads:[{relation:'mobility',
    status:'confirmed',actual:to,outcome:identify(to),prior:2,left:1,reduced:true}]}};
  const prior={proof:{project:{experiment:[{observation,laws:['a','b'],tests:[{op:4,image:image.slice()}]}]}},
    review:{continued:true,credit:false,reads:[{relation:'mobility',outcome:observation,
      status:'confirmed',left:2,reduced:true}]}};
  return [event,prior];
}
test('physical forecast and decision partition may enumerate the same alternatives differently',()=>{
  assert.equal(auditExperiment(...example()).left,1);
  const [e,p]=example();
  e.proof.project.basis[0].image[0]=e.proof.project.basis[0].image[1];
  assert.throws(()=>auditExperiment(e,p));
});
test('a fresh probe and a conditional test already present are both required',()=>{
  const [e,p]=example();
  e.applied.cost.spent.probes=0;
  assert.throws(()=>auditExperiment(e,p));
  e.applied.cost.spent.probes=1;
  p.proof.project.experiment[0].tests[0].image.reverse();
  assert.throws(()=>auditExperiment(e,p));
});