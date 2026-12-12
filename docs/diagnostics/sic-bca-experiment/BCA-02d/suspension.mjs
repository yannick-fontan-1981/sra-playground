import assert from 'node:assert/strict';
import {run,layouts,one,more} from './atelier.mjs';
import {decide} from './acces.mjs';
import {id} from '../BCA-02b/indices.mjs';

const details=[];
for(const layout of layouts) for(const request of [0,1]) for(const swap of [false,true]) {
  const setup={...layout,request,swap,lightAt:1,gateAt:2};
  const denied=[...one,'gate'];
  function check(opts,middle) {
    const r=run({...setup,...opts},[...denied,...middle,'gate']);
    const [first,post]=[r.trace[2],r.trace.at(-1)];
    assert.equal(first.observed.result,'no_visible_effect');
    assert.equal(post.pre.frame,first.pre.frame);
    assert.equal(post.sent.kind,'open');
    assert.equal(post.pre.options[0].pattern,first.pre.options[0].pattern);
    const copy=structuredClone(post.pre);
    const removed=decide(post.pre,'visit');
    assert.deepEqual(post.pre,copy);
    return {last:post.seal,role:post.pre.advice.kind,why:post.pre.advice.why,
      withoutVisit:removed.kind,withoutLoss:decide(post.pre,'loss').kind,
      before:first.pre.frame,denial:first.seal,resumed:post.pre.options[0].resume,
      visits:post.pre.visits.length,facts:post.pre.facts.length,opens:post.observed.opened,
      response:r.pre.answer.focus,after:r.pre.advice.kind,paused:r.pre.options[0]?.paused};
  }
  const active=check({},more),inert=check({gateAt:Infinity},more);
  assert.equal(active.last,inert.last);
  assert.equal(active.visits,2);
  assert.equal(active.resumed.extra.length,1);
  assert.deepEqual([active.role,active.withoutVisit,active.opens,!!active.response],['open','hold',true,true]);
  assert.deepEqual([inert.role,inert.opens,inert.paused,inert.after],['open',false,true,'hold']);

  const same=check({},one),count=check({countVisits:true},one);
  assert.equal(same.last,count.last);
  assert.deepEqual([same.role,same.opens,count.role,count.opens],['read',false,'read',true]);
  const noSample=check({hideOther:true},more);
  const changed=check({hideOther:true,flip:true},more);
  assert.equal(noSample.last,changed.last);
  for(const x of [noSample,changed]) {
    assert.equal(x.visits,2);
    assert.equal(x.facts,1);
    assert.equal(x.opens,true);
    assert.equal(x.role,'read');
    assert.equal(x.withoutLoss,'open');
  }
  assert.ok(noSample.response);
  assert.equal(changed.response,null);
  const twice=run({...setup,gateAt:Infinity},[...denied,...more,'gate',...one]);
  assert.equal(twice.pre.options[0].paused,true);
  assert.equal(twice.pre.advice.kind,'hold');
  details.push({setup,active,inert,same,count,noSample,changed});
}
const totals={};
for(const k of ['active','inert','same','count','noSample','changed']) {
  const field=q=>details.filter(d=>q(d[k])).length;
  totals[k]={attemptsSuggested:field(x=>x.role==='open'),ignoringVisit:field(x=>x.withoutVisit==='open'),
    ignoringLoss:field(x=>x.withoutLoss==='open'),openOnForcedRetry:field(x=>x.opens),
    justifiedOnForcedRetry:field(x=>x.response)};
}
console.log(JSON.stringify({cases:details.length,totals,digest:id(details),example:details[0]},null,2));
