import assert from 'node:assert/strict';
import {layouts,one,both,run} from './atelier.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {decide} from './acces.mjs';

const records=[];
for(const layout of layouts) {
  const test=(opts,path)=>run({...layout,...opts},path);
  const receipts=['normal','passive','trap'].map(receipt=>{
    const t=test({receipt},['first','exit']);
    const e=t.trace[1];
    assert.equal(e.pre.advice.control,String(t.w.coords.exit));
    assert.equal(e.sent.kind,'back');
    assert.deepEqual(e.pre.facts,e.observed.outcome.facts);
    if(receipt==='passive') {
      assert.equal(t.pre.advice.kind,'hold');
      assert.equal(t.pre.options[0].paused,true);
    }
    return {receipt,seal:e.seal,point:e.sent.xy,result:e.observed.result,status:e.status};
  });
  assert.equal(new Set(receipts.map(r=>r.seal)).size,1);
  assert.deepEqual(receipts.map(r=>r.result),['readers_restored','no_visible_effect','other_change']);
  assert.equal(receipts[2].status.terminal,'wrong');

  const moved=test({receipt:'competition'},[...one,'other','moved']);
  const p=moved.trace[3].pre;
  assert.equal(p.candidates.length,2);
  assert.equal(p.advice.control,String(moved.w.coords.moved));
  assert.equal(decide(p,'reuse').kind,'hold');
  assert.equal(moved.trace[3].observed.back,true);
  const tie=test({receipt:'tie'},[...one,'other']);
  assert.equal(tie.pre.candidates.filter(c=>c.reused).length,2);
  assert.equal(tie.pre.advice.kind,'hold');

  const rectangle=test({rectangular:true},['first','exit']);
  const raw=rectangle.trace[1].pre;
  assert.equal(raw.advice.kind,'hold');
  assert.equal(raw.panels.find(c=>c.control===String(rectangle.w.coords.exit)).veto,'sample_or_choice');
  assert.equal(rectangle.pre.phase,'board');
  assert.equal(rectangle.trace[1].observed.back,false); // missed despite physical return

  const access=[];
  for(const lightAt of [2,Infinity]) for(const gateAt of [2,Infinity]) {
    const r=test({lightAt,gateAt},[...both,'gate']);
    const e=r.trace.at(-1);
    assert.equal(e.pre.advice.kind,lightAt===2?'open':'hold');
    assert.equal(e.observed.opened,gateAt===2);
    if(gateAt!==2) assert.equal(r.pre.advice.kind,'hold');
    assert.deepEqual(e.pre.facts,r.pre.facts);
    access.push({visible:lightAt===2,operative:gateAt===2,pre:e.seal,proposed:e.pre.advice.kind,
      effect:e.observed.result,reply:r.pre.answer.focus});
  }
  assert.equal(access[0].pre,access[1].pre);
  assert.equal(access[2].pre,access[3].pre);
  assert.deepEqual(access.map(r=>!!r.reply),[true,false,true,false]);
  const animation=test({},[...both,'banner','banner']);
  assert.equal(animation.trace[4].pre.advice.kind,'open');
  assert.equal(animation.trace[5].pre.advice.kind,'hold');
  assert.equal(animation.pre.advice.kind,'hold'); // no fresh visit, false refusal
  assert.equal(animation.pre.frame,animation.trace[4].pre.frame);
  const reset=test({lightAt:Infinity},[...both,'banner','banner']);
  assert.equal(reset.trace[5].pre.options[0].changed,false);
  assert.equal(reset.pre.options[0].changed,false);

  const headers=['one','none','double'].map(header=>{
    const r=test({header},[...both,'gate']);
    const e=r.trace.at(-1);
    assert.ok(e.observed.opened);
    assert.equal(e.observed.requestSeen,header==='one');
    assert.equal(!!r.pre.answer.focus,header==='one');
    return {header,seal:e.seal,requestSeen:e.observed.requestSeen,reply:r.pre.answer.focus};
  });
  assert.equal(new Set(headers.map(x=>x.seal)).size,1);
  const changed=test({conflict:true},[...both,...one]);
  assert.deepEqual(changed.pre.facts,[changed.trace[4].pre.facts[1]]);
  assert.equal(changed.pre.advice.kind,'hold');
  assert.equal(changed.trace[4].observed.outcome.local,'conflict');

  // Mutating a returned plan or an argument must not rewrite a prediction.
  const {o,w,pre}=test({},['first']);
  const alias=o.before();
  alias.options.length=0;
  assert.deepEqual(o.before(),pre);
  const xy=[...w.coords.exit],prediction=o.sent(xy);
  xy[0]++;
  assert.deepEqual(prediction.xy,w.coords.exit);
  assert.throws(()=>o.before(),/Missing return/);
  assert.throws(()=>o.sent(xy),/Missing return/);
  const image=w.send(w.coords.exit);
  const after=o.returned(image);
  const frozen=id(o.before());
  image[0][0]++;
  assert.equal(id(o.before()),frozen);
  assert.throws(()=>o.returned(image),/Missing command/);
  assert.equal(after.back,true);

  records.push({layout,receipts,reuse:{moved:p.advice.control,without:decide(p,'reuse').kind,
    tie:tie.pre.advice.kind},rectangle:{pre:raw.advice.kind,returned:rectangle.pre.phase},
    access,animation:{sameImage:true,before:animation.trace[4].pre.advice.kind,after:animation.pre.advice.kind},
    headers,conflict:{after:changed.pre.advice.kind,kept:changed.pre.facts[0].returned}});
}
console.log(JSON.stringify(records,null,2));
