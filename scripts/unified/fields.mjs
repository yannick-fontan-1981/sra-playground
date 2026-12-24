import assert from 'node:assert/strict';
import { compare,casesFor } from './contrasts.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { mechanics,filled,fieldKey } from '../../src/gsa/coupling.mjs';
import { explainField,forecastField,updateField } from '../../src/gsa/field-study.mjs';

const modes=["interacting","evolving","nocoupling","noexposure","isolatedmotion","nocontactpeer","nomemorymotion","noprobesmotion","nomemoryprobe","noattraction","nopairs","norepel"];
const controls=[
  ['isolatedmotion','noexposure','nocoupling','interacting'],
  ['nocontactpeer','noattraction','nocoupling','interacting'],
  ['nomemoryprobe','nomemorymotion','noprobesmotion','interacting'],
];
const command=(p,t)=>t<5?{action_ref:'ACTION'+(t===4?5:p.axes[t])}:
  {action_ref:'ACTION6',data:p.buttons[t-5]};
const compact=v=>v.map(q=>[q.c,q.key,q.value,q.filled,fieldKey(q.other)]);

// Rebuild the hypothesis set using only the motion witnesses available up
// to each opening. A second pass through the dynamics checks each full
// route before testing the successive one-step receipts.
function diagnose(r){
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal),local=new Knowledge();
  const trace=[],counts={};
  let root,m,s;
  let matched=0,witnesses=0,projections=0;
  for(const [i,d]of decisions.entries()){
    const f=d.exchange.inference;
    assert.equal(f.method,'coupled-field');
    assert.equal(f.from,d.exchange.source);
    if(!f.at){
      root=f;
      const {field:g,start}=f;
      const model=explainField({g,s:start},local,'universe');
      assert.deepEqual(model.law,f.model.law);
      assert.deepEqual(model.proposed,f.model.proposed);
      assert.deepEqual(model.prior.map(t=>local.meaning(t)),f.model.prior.map(t=>k.meaning(t)));
      m=mechanics(g,f.model.law);
      s=start;
      let x=s;
      for(const t of f.route){
        x=m.step(x,t);
        assert(x);
        projections++;
      }
      assert(filled(g,x));
      assert.deepEqual(x,f.endpoint);
      trace.push({gesture:i+1,level:r.steps[i].level,prior:f.model.prior,proposed:f.model.proposed,
        size:f.route.length,search:f.search,experiment:f.probe,information:f.information,baseline:f.baseline,choice:f.t});
    }
    assert.equal(f.origin,root.origin);
    assert.equal(f.t,root.route[f.at]);
    assert.equal(f.remaining,root.route.length-f.at);
    assert.deepEqual(d.exchange.action,command(root.projection,f.t));
    const verified=forecastField(m.g,s,m.law,f.t);
    const e=f.forecast;
    assert.equal(fieldKey(verified.expected),fieldKey(e.expected));
    assert.deepEqual(compact(verified.contrasts),compact(e.contrasts));
    assert.equal(verified.filled,e.filled);
    const out=d.receipt.subscribers.world.motion;
    assert(out.used&&out.matched);
    assert.equal(out.end,e.filled);
    assert.equal(out.end,f.remaining===1);
    if(!out.end)matched++;
    s=e.expected;
    const result=updateField(local,'universe',verified,s,out.end,f.from,d.receipt.after);
    assert.equal(result.changes.length,out.changes.length);
    for(const [j,q]of out.changes.entries()){
      const proof=k.beliefs.proofs.get(q.proof);
      assert.equal(proof.source.kind,'field-contrast');
      assert.equal(proof.claim,q.id);
      assert.equal(proof.source.source,f.from);
      assert.equal(proof.source.ref,d.receipt.after);
      const a=result.changes[j];
      assert.deepEqual(k.meaning(q.id),local.meaning(a.id));
      assert.deepEqual([a.yes,a.no],[q.yes,q.no]);
      counts[q.key]=(counts[q.key]??0)+1;
      witnesses++;
    }
  }
  assert.equal(projections,r.steps.length);
  return {matched,projections,witnesses,counts,trace};
}

const views=['native','combined'];
await compare('U55c-controls',views.flatMap(v=>casesFor(['CWSE'],modes,v)),'interacting',
  views.flatMap(v=>controls.map(arms=>['CWSE',v,arms])),diagnose);
