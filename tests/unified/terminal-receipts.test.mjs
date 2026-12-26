import test from 'node:test';
import assert from 'node:assert/strict';
import {adjudicate,tally,totals} from '../../scripts/unified/terminal-receipts.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

function proposal(hypotheses,advanced){
  return {prediction:true,strategy:'test',modeling:{question:{hypotheses}},
    modelReceipt:{observed:hypotheses.map(t=>({id:t.id,actual:advanced,matched:t.expect===advanced}))}};
}
test('a prediction flag or a post hoc credit does not announce victory',()=>{
  const d=proposal([],true);
  d.outcome='credit';
  assert.equal(adjudicate(d,true).forecast,null);
  assert.equal(adjudicate(proposal([{relation:'reached',id:9,expect:true}],true),true).forecast,null);
});
test('a completion, an explicit transition and a negative expectation keep their meanings',()=>{
  const done={id:1,relation:'allObligations',expect:true};
  const advance={id:2,relation:'observation',credit:true,expect:true};
  const no={id:3,relation:'observation',credit:true,expect:false};
  assert.equal(adjudicate(proposal([done],true),true).forecast,'completion');
  assert.equal(adjudicate(proposal([no],true),true).forecast,null);
  const e=adjudicate(proposal([done,advance,no],false),false);
  assert(e.disagreement);
  assert.equal(e.forecast,'transition');
  const r=tally([{won:0,finished:false,events:[e]}]);
  assert.equal(r.announced,1);assert.equal(r.falseAlarms,1);
  assert.throws(()=>adjudicate(proposal([advance],false),true));
});
test('all archived terminal claims reconcile with their native cohorts',()=>{
  const runs=read(evidence+'U118t-terminal.json.gz');
  for(const a of runs)assert.deepEqual(totals(a.rows),a.summary);
  const w=runs[1].summary.wins;
  assert.equal(w.finished.length,6);
  assert.equal(w.explicit+w.completion+w.missing,w.won);
  assert.equal(w.confirmed+w.falseAlarms,w.announced);
  assert.equal(w.allAnnounced.length,5);
});
