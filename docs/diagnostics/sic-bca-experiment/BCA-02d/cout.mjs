import assert from 'node:assert/strict';
import {layouts,one,more,run} from './atelier.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {decide} from './acces.mjs';
import {compare} from './frontiere.mjs';

const paths={
  hold:[],direct:['gate'],cover:[...more,'gate'],repeat:[...one,'gate'],
  retry:['gate',...more,'gate'],recover:['gate','recover',...more,'gate'],
  testBack:['gate','recover']
};
const totals={},observations=[],budgets=[1,2,3,4,5];
const same=(a,b)=>assert.deepEqual(a,b);
for(const layout of layouts) for(const request of [0,1]) for(const swap of [false,true])
for(const values of [[0,1],[1,1]]) {
  const base={...layout,request,swap,values,lightAt:1};
  const start=run(base,one);
  const p=start.pre,coords=start.w.coords;
  assert.equal(start.trace[0].pre.advice.control,String(coords.first));
  assert.equal(start.trace[1].pre.advice.control,String(coords.exit));
  assert.equal(p.cues[0],p.facts[0].source);
  assert.equal(p.advice.control,String(coords.other));
  assert.equal(p.contrast.proposal,null);
  assert.equal(decide(p,'loss').control,String(coords.gate));
  assert.equal(decide(p,'change').control,p.advice.control);
  assert.equal(compare(p,1,'budget').choice.control,p.advice.control);
  assert.equal(compare(p,1).choice.control,String(coords.gate));
  assert.equal(compare(p,3).choice.control,String(coords.other));
  assert.equal(compare(p,3,'loss').choice.control,String(coords.gate));
  assert.equal(compare(p,0).choice.kind,'hold');
  const group={base,prefix:start.history(),facts:id(p.facts),initial:id(p),advice:p.advice,
    withoutLoss:decide(p,'loss'),short:compare(p,1),long:compare(p,3),worlds:[]};

  for(const [name,opts] of Object.entries({
    stable:{gateAt:1},late:{gateAt:2},switchLive:{gateAt:1,flip:true},
    switchClosed:{gateAt:1,flip:true,back:'passive'},switchTrap:{gateAt:1,flip:true,back:'trap'}
  })) {
    const options={...base,...opts};
    const results={};
    const attempts=['hold','direct','cover','repeat'];
    if(name==='late') attempts.push('retry');
    if(opts.flip) attempts.push('testBack');
    if(name==='switchLive') attempts.push('recover');
    for(const label of attempts) {
      const path=paths[label];
      const r=label==='hold'?start:run(options,[...one,...path]);
      const initial=r.trace[one.length]?.pre??r.pre;
      same(initial,p);
      assert.equal(r.trace.length,one.length+path.length);
      const opened=r.pre.phase==='bank';
      const a=r.pre.answer;
      if(a.focus) {
        assert.equal(a.focus,r.w.correct);
        assert.equal(a.withoutTarget,null);
        assert.equal(a.withoutOthers,a.focus);
        assert.equal(a.proof.source,a.target);
      }
      if(label==='cover') {
        const move=r.trace.slice(one.length);
        assert.equal(move[0].pre.advice.control,String(coords.other));
        assert.equal(move[1].pre.advice.control,String(coords.exit));
        assert.equal(move[2].pre.advice.control,String(coords.gate));
        assert.ok(a.focus);
        assert.equal(a.proof.returned,r.pre.facts[+!!opts.flip].returned);
      }
      if(label==='direct') {
        assert.equal(opened,name!=='late');
        assert.equal(!!a.focus,name==='stable');
        if(opts.flip) {
          assert.equal(a.why,'missing_provenance');
          assert.equal(r.pre.advice.kind,'hold');
          assert.equal(r.pre.candidates[0].control,String(coords.recover));
          assert.equal(r.pre.candidates[0].reused.origin,'receipt');
          same(p.facts,r.pre.facts);
        }
      }
      if(label==='repeat') {
        assert.equal(r.pre.facts.length,1);
        assert.equal(!!a.focus,name==='stable');
      }
      if(label==='testBack') {
        const t=r.trace.at(-1);
        assert.equal(t.sent.kind,'back');
        assert.equal(t.observed.back,name==='switchLive');
        assert.equal(!!t.status.terminal,name==='switchTrap');
      }
      if(label==='recover'||label==='retry') assert.ok(a.focus);
      if(label==='retry') {
        const retry=r.trace.at(-1).pre;
        assert.equal(retry.advice.control,String(coords.gate));
        assert.equal(decide(retry,'visit').kind,'hold');
      }
      if(label==='recover') {
        assert.equal(r.trace[one.length+2].observed.outcome.link,'supported');
        assert.equal(r.pre.facts.length,2);
        assert.equal(a.proof.returned,r.pre.facts[1].returned);
      }
      results[label]={cost:path.length,at:r.status.phase,opened,reason:a.why,reply:a.focus,
        returned:a.proof?.returned,terminal:r.status.terminal,first:r.trace[one.length]?.seal,
        last:r.trace.at(-1).seal,history:r.history()};
    }
    const repair=name==='late'?'retry':name==='switchLive'?'recover':'direct';
    const bestAfterDirect=results[repair];
    const cover=results.cover;
    const z=totals[name]??={prefixes:0,immediate:0,cover:0,repeat:0,afterRepair:0,
      recoverable:0,backErrors:0,delta:null,budgets:{}};
    z.prefixes++;
    z.immediate+=+!!results.direct.reply;
    z.cover+=+!!cover.reply;
    z.repeat+=+!!results.repeat.reply;
    z.afterRepair+=+!!bestAfterDirect.reply;
    z.backErrors+=+(results.testBack?.terminal==='wrong');
    z.recoverable+=+(repair==='recover' && !!bestAfterDirect.reply);
    const delta=bestAfterDirect.reply?bestAfterDirect.cost-cover.cost:null;
    if(z.prefixes!==1) assert.equal(z.delta,delta);
    z.delta=delta;
    for(const h of budgets) {
      const b=z.budgets[h]??={openingFirst:0,coverFirst:0,limited:0,ignoreBudget:0};
      const directOK=!!bestAfterDirect.reply && bestAfterDirect.cost<=h;
      const coverOK=!!cover.reply && cover.cost<=h;
      b.openingFirst+=+directOK;
      b.coverFirst+=+coverOK;
      for(const [key,mask] of [['limited',null],['ignoreBudget','budget']]) {
        const choice=compare(p,h,mask).choice;
        b[key]+=+(choice.kind==='read'?coverOK:choice.kind==='open' && directOK);
      }
    }
    group.worlds.push({name,results});
  }
  const [stable,late,...switched]=group.worlds.map(w=>w.results);
  // Equal predictions include the actual command before contrary returns.
  for(const method of ['direct','cover','repeat']) {
    assert.equal(new Set(group.worlds.map(w=>w.results[method].first)).size,1);
    assert.equal(new Set(group.worlds.map(w=>w.results[method].last)).size,1);
  }
  assert.equal(new Set(switched.map(w=>w.testBack.last)).size,1);
  assert.equal(stable.cover.reply===switched[0].cover.reply,values[0]===values[1]);
  assert.notEqual(stable.cover.returned,switched[0].cover.returned);
  assert.equal(late.retry.cost,4);
  assert.equal(switched[0].recover.cost,5);
  observations.push(group);
}
assert.equal(observations.length,32);
assert.deepEqual(Object.values(totals).map(t=>t.delta),[-2,1,2,null,null]);
assert.equal(totals.switchTrap.backErrors,32);
const distinctPrefixes=new Set(observations.map(t=>t.prefix)).size;
const differingPoints=observations.filter(t=>t.worlds[0].results.cover.reply!==t.worlds[2].results.cover.reply).length;
assert.equal(differingPoints,16);
console.log(JSON.stringify({designs:observations.length,distinctPrefixes,differingPoints,totals,
  digest:id(observations),example:observations[0]},null,2));
