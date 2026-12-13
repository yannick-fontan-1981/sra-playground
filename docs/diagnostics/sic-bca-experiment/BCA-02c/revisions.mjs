import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {id} from '../BCA-02b/indices.mjs';
import {layouts,fixture,both,one,open,replay,scored,point} from './montage.mjs';

const base=JSON.parse(readFileSync(new URL('../BCA-02b/revisions.json',import.meta.url)));
const records=[],reviews=[];
for(const layout of layouts) {
  const old=base.find(r=>r.page===layout.page && r.cue===layout.cue);
  for(const kind of ['framed','absent']) {
    const g=fixture({...layout,request:1,fault:kind==='framed'?'framed':null,subset:kind==='absent'});
    const run=replay(g,both);
    const {trace,plan}=run, a=plan.answer;
    const first=trace[0].outcome;
    assert.equal(first.link,'supported');
    assert.equal(first.local,'provisional');
    assert.equal(plan.facts.length,2);
    assert.deepEqual(plan.facts.map(f=>plan.bank.choices.filter(c=>c.value===f.value).length),
      old.framedMark.matches);
    assert.equal(a.raw,old.absentUnrequestedValue.withCheck);
    assert.equal(a.focus,old.absentUnrequestedValue.expected);
    assert.equal(a.proof.source,trace[2].forecast.prediction.link.source);
    assert.equal(a.proof.returned,trace[2].outcome.after);
    assert.notEqual(a.proof.source,first.facts[0].source);
    assert.deepEqual(a.represented,[a.target]);
    const scores=scored(g,run);
    assert.deepEqual([scores.raw,scores.focus],['abstain','right']);
    // A weak bypass that admits every local receipt would count the bar.
    assert.equal(a.stored.length,2);
    const pre=run.observer.before(), prediction=run.observer.sent(point(a.focus));
    assert.equal(prediction.reply,true);
    const noEffect=run.observer.returned(g.final);
    assert.equal(noEffect.reply,'no_immediate_effect');
    const next=run.observer.before();
    assert.equal(next.answer.why,'suspended_point');
    assert.equal(next.answer.focus,null);
    assert.deepEqual(next.facts,pre.facts);
    records.push({...layout,kind,history:run.history,link:first.link,local:first.local,
      authenticFirst:kind==='absent',represented:a.represented,used:a.proof,
      raw:a.raw,focus:a.focus,scores,ifInert:next.answer.why});
  }

  // Same submitted command, opposite returned subject. Both facts are
  // missing before the read. Independently vary the later request.
  for(const fault of ['wrong','mark','noSubject','ambiguous','framed']) {
    const make=request=>fixture({...layout,request,fault,values:[1,1]});
    const pair=[0,1].map(i=>make(i));
    const [requested,other]=pair.map(g=>replay(g,both));
    const beforeReturn=run=>run.trace.map(({pre,xy,forecast})=>({pre,xy,forecast}));
    assert.deepEqual(beforeReturn(requested),beforeReturn(other));
    const a=requested.plan.answer,b=other.plan.answer,first=requested.trace[0];
    assert.deepEqual(requested.plan.facts,other.plan.facts);
    assert.equal(a.focus,null);
    assert.equal(b.focus,String(pair[1].answer));
    assert.equal(b.proof.returned,other.trace[2].outcome.after);
    assert.equal(b.raw,null);
    assert.equal(scored(pair[1],other).focus,'right');
    assert.equal(scored(pair[0],requested).focus,'abstain');
    assert.equal(a.why,fault==='framed'?'unmatched_patch':'missing_provenance');
    assert.equal(first.outcome.link,({wrong:'contradicted',mark:'supported',noSubject:'unreadable',
      ambiguous:'ambiguous',framed:'supported'})[fault]);
    assert.equal(first.outcome.facts.length,Number(fault==='framed'));
    const expected=replay(fixture({...layout,values:[1,1]}),both);
    if(fault!=='ambiguous') {
      assert.deepEqual(first.pre,expected.trace[0].pre);
      assert.deepEqual(first.forecast,expected.trace[0].forecast);
    }
    // The earlier cue must not be inferred from a just-produced receipt.
    assert.deepEqual(requested.trace[1].pre.cues,[]);
    reviews.push({...layout,fault,pre:id([first.pre,first.forecast]),link:first.outcome.link,
      local:first.outcome.local,firstRequested:a.why,otherRequested:b.focus});
  }
}

const scope=[];
for(const layout of layouts) {
  for(const early of [false,true]) for(const fault of [null,'mark']) {
    const g=fixture({...layout,early,fault,request:1});
    const r=replay(g,both);
    const [start,after]=r.trace.map(t=>t.pre);
    assert.equal(start.cues.length,Number(early));
    assert.deepEqual(after.cues,layout.page?[]:start.cues);
    if(!layout.page) assert.equal(after.copies.length,start.cues.length+1);
    if(early) {
      assert.equal(start.read.source,r.plan.answer.target);
      assert.notEqual(start.read.control,start.raw.control);
    }
  }
  // A different subject on a later read contests the prediction for that
  // edge. A different patch for the *same* subject contests the old value.
  for(const issue of ['wrong','conflict']) {
    const g=fixture(layout);
    const change=fixture({...layout,...(issue==='wrong'?{fault:'wrong'}:{values:[1,1]})});
    g.reads.push(change.reads[0]);
    const r=replay(g,[...one(0),...one(1),...one(2),open()]);
    const after=r.trace[4].outcome;
    const unchanged=after.facts.find(f=>f.source===r.trace[2].forecast.prediction.link.source);
    assert.equal(unchanged.returned,r.trace[2].outcome.after);
    const a=r.plan.answer;
    if(issue==='wrong') {
      assert.equal(after.link,'contradicted');
      assert.equal(after.rejected.length,1);
      assert.equal(after.facts.length,2);
      assert.equal(a.proof.returned,r.trace[0].outcome.after);
      assert.equal(a.focus,String(g.answer));
    } else {
      assert.equal(after.link,'supported');
      assert.equal(after.local,'conflict');
      assert.equal(after.facts.length,1);
      assert.equal(a.focus,null);
      assert.deepEqual(after.disputed,[a.target]);
    }
    scope.push({...layout,issue,link:after.link,local:after.local,saved:after.facts.length,
      oldValueUsed:a.focus,otherPreserved:unchanged.returned});
  }
}
assert.equal(records.length,8);
console.log(JSON.stringify({records,reviews,scope},null,2));
