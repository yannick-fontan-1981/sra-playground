import assert from 'node:assert/strict';
import {id} from '../BCA-02b/indices.mjs';
import {judge} from '../BCA-02c/contrepreuve.mjs';
import {both,one,settings,trial,sameStart} from './chemins.mjs';

const totals={},details=[],examples=[];
for(const config of settings) {
  const root=trial(config,both),p=root.plan;
  const direct=trial(config,[...both,'open']);
  const conditional=direct.plan.conditionalCopy;
  assert.equal(p.action.kind,'open');
  assert.equal(p.checkingSample.kind,'read');
  assert.equal(p.checkingSample.control,p.probe.proposal);
  assert.equal(conditional,String(direct.correct));
  const entry={config,unchanged:root.seal,control:conditional,scenarios:[]};
  const probes=new Set(),submits=new Set(),terminals=new Set();
  for(const rule of ['copy','exclude','passive']) for(const change of [false,true]) {
    const cfg={...config,rule,change};
    const key=rule+(change?'_unstable':'_stable');
    const counts=totals[key]??={n:0,straight:{right:0,wrong:0,inert:0},
      recheck:{right:0,wrong:0,inert:0,hold:0},guard:{hold:0}};
    counts.n++;
    // Prefix, bank and proposed click are invariant before any test.
    const send=conditional.split(',').map(Number);
    const naked=trial(cfg,[...both,'open',send]);
    sameStart(root,naked);
    sameStart(direct,naked);
    const submit=naked.events.at(-1);
    assert.equal(submit.send.kind,'deposit');
    assert.equal(submit.pre.action.kind,'hold');
    submits.add(submit.seal);
    counts.guard.hold++;
    const verdict=r=>r.state==='live'?'inert':r.state;
    const result=verdict(naked);
    counts.straight[result]++;
    assert.equal(result,rule==='passive'?'inert':rule==='exclude'?'wrong':'right');
    if(result==='inert') {
      assert.equal(naked.plan.conditionalCopy,null);
      assert.equal(submit.out.effect,'inert');
    } else terminals.add(id(submit.out));
    // Same request, but a repeat after acquiring another sample.
    const checked=trial(cfg,[...both,...one,'open']);
    sameStart(root,checked);
    const test=checked.events[both.length];
    assert.equal(String(test.send.xy),p.checkingSample.control);
    probes.add(test.seal);
    const comparison=judge(p.probe,test.send.forecast.prediction,test.out.outcome);
    assert.equal(comparison.observed,change?'different':'same');
    assert.equal(checked.events.at(-1).pre.probe?.proposal??null,null);
    const facts=checked.plan.plan.facts;
    assert.deepEqual(facts.find(f=>f.source===p.plan.facts[1].source),p.plan.facts[1]);
    assert.equal(checked.plan.conditionalCopy,change?null:conditional);
    assert.equal(facts.length,change?1:2);
    let outcome='hold';
    if(!change) {
      const again=trial(cfg,[...both,...one,'open',send]);
      sameStart(checked,again);
      outcome=verdict(again);
      assert.equal(outcome,result);
    }
    counts.recheck[outcome]++;
    entry.scenarios.push({key,probe:test.seal,deposit:submit.seal,comparison,result,outcome});
  }
  assert.equal(probes.size,1);
  assert.equal(submits.size,1);
  assert.equal(terminals.size,1);
  details.push(id(entry));
  if(!examples.length) examples.push(entry);
}
console.log(JSON.stringify({conditions:settings.length,totals,examples,digest:id(details)},null,2));
