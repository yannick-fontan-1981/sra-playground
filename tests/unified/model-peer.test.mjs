import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {peerForecast,peerReceipt,continuationOf,canResume} from '../../src/gsa/factors/model-outcome.mjs';
import {publicPolicy} from '../../src/gsa/factors/model-advisor.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {trials} from '../../scripts/unified/model-comparison.mjs';

test('A contraction on a common decision can justify a new check, not a different command or premise',()=>{
  const goal={sites:[3],role:'agents'};
  const support={status:'supported',consistent:1,assumptions:4};
  const checked=peerForecast(support,true,true,false);
  const yes={aligned:true,continued:true,explained:true,status:'narrowed',left:1,prior:4};
  assert.equal(peerReceipt(checked,yes,false),true);
  assert.equal(peerReceipt(checked,yes,true),false);
  for(const bad of [{aligned:false},{continued:false},{explained:false},{scope:true},{status:'reopened'},
    {prior:5},{left:2},{left:0}])assert.equal(peerReceipt(checked,{...yes,...bad},false),false);
  for(const args of [[support,false,true,false],[support,true,false,false],[support,true,true,true],
    [{...support,status:'testable'},true,true,false],[{...support,consistent:4},true,true,false]])
    assert.equal(peerForecast(...args),undefined);
  assert(peerForecast({...support,consistent:4},true,true,false,true));
  const ops=[2,4,4],projected={turn:0,agents:[1]},prior={goal,ops,projected};
  const resume=(position=projected,remaining=ops.slice(1))=>continuationOf(prior,{proof:{
    continuing:true,trajectory:{ops:remaining},evidence:{scope:{goal},prior:position}}});
  assert.equal(resume(),true);
  assert.equal(resume({turn:0,agents:[2]}),false);
  assert.equal(resume(projected,[4,1]),false);
  assert.equal(canResume({continued:true},{confirmed:true,continued:true},support),false);
  assert.equal(canResume({receipt:true},{confirmed:true,continued:true},support),false);
  assert.equal(canResume({},{busy:true,confirmed:true,continued:true},support),false);
});

test('The new permission is separate from all reader capabilities and reversible',()=>{
  const reference=configuration('factoredmodelprovision');
  for(const key of ['peerReduced','peerIntact']){
    for(const name of Object.values(trials[key])){
      const cfg=configuration('factored'+name);
      assert.deepEqual(publicPolicy(cfg),{...publicPolicy(reference),direct:name.includes('direct')});
      assert.equal(!!cfg.peerEvidence,name.includes('jointcredit'));
      assert.equal(name.includes('withoutnominationrelative'),key==='peerReduced');
    }
  }
  assert.equal(configuration('factoredmodeljointcreditwithoutpeerevidence').peerEvidence,undefined);
});

test('Count actual common discriminating transitions, independently of any counterfactual credit',()=>{
  const x=read('docs/unified/evidence/U671s-model.json.gz');
  const t=x.runs.find(r=>r.tag==='U671g');
  const events=[];
  for(const {code,answered}of t.records)for(const {at,level,prior:p,answer:a}of answered){
    const offer=peerForecast(p?.assessment,p?.project==='complete',p?.same,p?.eligible);
    if(peerReceipt(offer,a,a?.credit))events.push({code,at,level});
  }
  assert.equal(events.length,32);
  assert.equal(new Set(events.map(t=>t.code)).size,7);
  assert.equal(new Set(events.map(t=>t.code+'/'+t.level)).size,24);
  assert(events.some(t=>t.code==='SS09'&&t.at===17));
});
