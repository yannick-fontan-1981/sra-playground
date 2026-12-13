// Measure to the bank with the current subject's witness. No submission.
import assert from 'node:assert/strict';
import {id} from '../BCA-02b/indices.mjs';
import {one,both,settings,trial,sameStart} from './chemins.mjs';

const summary={},examples=[],details=[];
for(const config of settings) {
  const root=trial(config,one);
  const p=root.plan;
  assert.equal(p.plan.facts.length,1);
  assert.equal(p.action.kind,'read');
  assert.equal(p.assumingStableRequest.kind,'open');
  assert.equal(p.probe.proposal,null);
  const frameKey=p.plan.frame;
  const entry={config,decision:p.action,ifStable:p.assumingStableRequest,seal:root.seal,routes:{}};
  function measure(name,r,cost,eligible) {
    sameStart(root,r);
    assert.equal(r.events.length-one.length,cost);
    const z=r.plan,match=z.conditionalCopy;
    assert.equal(!!match,eligible,name);
    if(match) {
      assert.equal(match,String(r.correct));
      assert.equal(z.plan.answer.proof.source,z.plan.answer.target);
      assert.equal(z.plan.answer.withoutTarget,null);
    }
    const measures=summary[name]??={cases:0,gestures:cost,proof:0,withinThree:0,terminalErrors:0};
    measures.cases++;
    measures.proof+=Number(!!match);
    measures.withinThree+=Number(!!match&&cost<=3);
    measures.terminalErrors+=Number(r.state==='wrong');
    entry.routes[name]={events:r.events.slice(one.length).map(e=>e.event),seal:r.seal,
      requested:z.plan.answer.target,match,state:r.state};
  }
  measure('wait',root,0,false);
  const direct=trial(config,[...one,'open']);
  const opening=direct.events[2];
  assert.equal(opening.send.kind,'open');
  assert.equal(opening.out.request,'same');
  assert.equal(String(opening.send.xy),p.assumingStableRequest.control);
  measure('earlyStable',direct,1,true);
  const repeat=trial(config,[...one,...one,'open']);
  assert.equal(repeat.events[4].pre.plan.facts.length,1);
  assert.deepEqual(repeat.plan.plan.facts,direct.plan.plan.facts);
  measure('repeatBeforeOpening',repeat,3,true);
  for(const shift of [false,true]) {
    const mode=shift?'Changed':'Stable';
    const full=trial({...config,shift},[...both,'open']);
    assert.equal(String(full.events[2].send.xy),p.action.control);
    assert.equal(full.events[4].pre.action.kind,'open');
    assert.deepEqual(full.events[4].pre.plan.facts[0],p.plan.facts[0]);
    measure('complete'+mode,full,3,true);
    const late={...config,shift,gate:'late'};
    const lateDirect=trial(late,[...both,'open']);
    assert.equal(lateDirect.seal,full.seal);
    measure('lateComplete'+mode,lateDirect,3,true);
    const locked=trial(late,[...one,'open']);
    assert.equal(locked.events[2].seal,opening.seal);
    assert.equal(locked.events[2].event,'blocked');
    assert.equal(locked.plan.candidates[0].suspended,true);
    assert.equal(locked.plan.action.kind,'read');
    measure('lockedAlone'+mode,locked,1,false);
    const retry=trial(late,[...one,'open','other','back','open']);
    sameStart(locked,retry);
    const beforeRetry=retry.events[5].pre;
    assert.equal(beforeRetry.plan.frame,frameKey);
    assert.equal(beforeRetry.candidates[0].suspended,false);
    assert.equal(beforeRetry.action.kind,'open');
    assert.deepEqual(beforeRetry.plan.facts,full.events[4].pre.plan.facts);
    assert.equal(retry.plan.conditionalCopy,full.plan.conditionalCopy);
    measure('lateProbeThenComplete'+mode,retry,4,true);
    const again=trial(late,[...one,'open',...one]);
    sameStart(locked,again);
    assert.equal(again.plan.plan.frame,frameKey);
    assert.equal(again.plan.candidates[0].suspended,true);
    assert.equal(again.plan.visited.length,1);
    assert.equal(again.plan.action.kind,'read');
  }

  const revise={...config,shift:true};
  const short=trial(revise,[...one,'open']);
  assert.equal(short.events[2].seal,opening.seal);
  assert.equal(short.events[2].out.request,'changed');
  assert.equal(short.plan.plan.answer.why,'missing_provenance');
  assert.equal(short.plan.candidates[0].returnedBefore,true);
  assert.equal(short.plan.action.kind,'hold');
  assert.deepEqual(short.plan.plan.facts,direct.plan.plan.facts);
  measure('earlyChanged',short,1,false);
  const exits={};
  for(const exit of ['works','frozen','inert','trap']) {
    const r=trial({...revise,exit},[...one,'open','leave']);
    sameStart(short,r);
    assert.equal(r.events[3].send.kind,'exit');
    exits[exit]=r;
    measure('exit_'+exit,r,2,false);
  }
  const {works,frozen,inert,trap}=exits;
  assert.equal(new Set(Object.values(exits).map(r=>r.events[3].seal)).size,1);
  assert.equal(works.seal,frozen.seal);
  assert.equal(works.plan.plan.frame,frameKey);
  assert.equal(inert.plan.phase,'bank');
  assert.equal(inert.plan.candidates[0].suspended,true);
  assert.equal(trap.state,'wrong');
  const recovery=[...one,'open','leave','other'];
  const dead=trial({...revise,exit:'frozen'},recovery);
  const recovered=trial(revise,[...recovery,'back','open']);
  sameStart(works,recovered);
  sameStart(frozen,dead);
  assert.equal(dead.events[4].seal,recovered.events[4].seal);
  assert.equal(dead.events[4].event,'inert');
  assert.equal(recovered.events[4].event,'read');
  assert.equal(dead.plan.plan.facts.length,1);
  measure('frozenReader',dead,3,false);
  measure('recovered',recovered,5,true);
  if(examples.length===0) examples.push(entry);
  details.push(id(entry));
}
console.log(JSON.stringify({settings:settings.length,summary,examples,digest:id(details)},null,2));
