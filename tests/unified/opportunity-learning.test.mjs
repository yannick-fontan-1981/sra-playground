import assert from 'node:assert/strict';
import test from 'node:test';
import {measureOpportunities} from '../../scripts/unified/relational/opportunities.mjs';
import {histories,exercise,literal,packet,oracle} from '../../scripts/unified/relational/relevance.mjs';
import {profile,meter} from '../../scripts/unified/relational/comparison.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {distinguish,forecastOpportunity} from '../../src/gsa/knowledge/common/conditional-distinction.mjs';
import {description,priorSupport} from '../../src/gsa/knowledge/common/observation-support.mjs';

const g=()=>generation(meter(),'verify');
const index=profile(),a=measureOpportunities(index),m=a.ordinary.experience;
test('induction uses paid, observed attempts only',()=>{
  assert.deepEqual(m.profile,{attempts:48,groups:6,mixed:1});
  assert.equal(a.exact.experience.yes,undefined);
  assert.equal(a.joint.experience.yes,undefined);
  assert.equal(a.adapter.experience.yes,undefined);
  assert.equal(m.yes.law,'conditional');
  assert.equal(m.yes.key,'groups');
  const fake={...a.observations[0],established:false,tested:false};
  assert.deepEqual(distinguish([fake,...a.observations],g()),m);
  assert.equal(distinguish([fake],g()),undefined);
  assert.equal(distinguish(Array(129).fill(fake),g()),undefined);
  assert.equal(distinguish([...a.observations,{...fake,tested:true,fields:{answer:1}}],g()),undefined);
});
test('same prior descriptions and different proof results, one attempt per occasion',()=>{
  const x=[1,12].map(i=>{
    const work=g();
    return description(priorSupport(packet(histories(i)),work),work);
  });
  assert.deepEqual(x[0].fields,x[1].fields);
  for(const c of x)assert.deepEqual(forecastOpportunity(m,c.fields,g()),{positive:1,open:1});
  assert.deepEqual(x.map(t=>t.verify().state),['established','unknown']);
  for(const c of x)assert.throws(()=>c.verify(),/Repeated/);
});
test('a favorable class never substitutes for a proof',()=>{
  const forged={yes:{law:'constant',label:1},open:{law:'constant',label:0}};
  const p=packet(histories(12));
  const opts={experience:forged,reflect:'available'};
  const r=exercise(index,p,'identical',opts);
  assert.equal(r.by,literal);
  assert.equal(r.proposed.revalidation.state,'unknown');
  assert.deepEqual(r.value,oracle(histories(12)));
  assert.equal(exercise(index,p,'identical',{...opts,withdraw:[literal]}).value,undefined);
});
test('restore and reverse opportunity order, remove the right to act',()=>{
  const m2=distinguish([...a.observations].reverse(),g());
  for(const {fields}of a.observations)assert.deepEqual(forecastOpportunity(m2,fields,g()),
    forecastOpportunity(m,fields,g()));
  const p=packet(histories(1));
  const run=reflect=>exercise(index,p,'identical',{reflect,experience:m,withdraw:[literal]});
  const on=run('available'),off=run('withheld');
  assert.deepEqual(on.proposed.reflection.preChoice,off.proposed.reflection.preChoice);
  assert.deepEqual(on.proposed.reflection.forecast,off.proposed.reflection.forecast);
  assert.deepEqual(on.value,[[1,2]]);
  assert.equal(off.value,undefined);
});
test('a primary path can be retained without paying for a competing proof',()=>{
  const row=packet(histories(1));
  const k=exercise(index,row,'identical',{reflect:'economical',experience:m});
  assert.equal(k.by,literal);
  assert.equal(k.proposed.reflection.reason,'complete-path-already-available');
  const b=exercise(index,row,'identical',{reflect:'economical',experience:m,withdraw:[literal]});
  assert.deepEqual(b.value,k.value);
});
