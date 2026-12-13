// Fixed-prefix experiments. Commands in the probes are fixed before any probe return.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPrismesBackend} from '../../../../src/runtime/prismes-backend.ts';
import {monitor} from './indice-panneau.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {build} from '../BCA-02b/scenes.mjs';

const load=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const {events}=load('../preuves/integration.json');
const {otherInterface}=load('../BCA-02b/prefixes.json');
const {historical,fixedPrefix}=load('../BCA-02b/prismes.json');
const point=s=>s.split(',').map(Number);
async function prefix(length) {
  const game=createPrismesBackend();
  const click=([x,y])=>game.dispatch({type:'action',actionId:6,data:{x,y}});
  let view=await game.dispatch({type:'load',code:'PRSM'});
  let o=monitor(view.frame);
  const history=[view.frame];
  for(const e of events.slice(0,length)) {
    o.proposal();
    o.predict(e.action);
    const next=await click(e.action);
    history.push(e.action,next.frame);
    assert.equal(id(next.frame).slice(0,16),e.frame);
    o.update(next.frame);
    if(next.levelsCompleted!==view.levelsCompleted) o=monitor(next.frame);
    view=next;
  }
  return {click,view,o,history:id(history)};
}

// Synthetic mock only. The fixture assigns a read role to a display.
// Copy the central emblem into a new measurement page independently of the
// predicted subject. Vary the recorded diagonal alone, holding the query fixed.
function activePage(rows,xy,diagonal) {
  if(String(xy)!=='15,14') return rows;
  const page=build({values:[diagonal,1]}).reads[0].after;
  for(let y=0;y<7;y++) for(let x=0;x<7;x++) page[28+y][18+x]=rows[33+y][29+x];
  return page;
}

async function contrast({n,grid,recorded,proposed}) {
  const base=await prefix(n-1);
  const plan=base.o.proposal();
  assert.equal(plan.frame,grid);
  assert.equal(plan.raw.control,proposed);
  assert.equal(plan.external,3);
  assert.equal(plan.conservative,null);
  const probes=plan.raw.alternatives.map(a=>point(a.control));
  const hypothesis=await prefix(n-1);
  assert.equal(hypothesis.history,base.history);
  assert.deepEqual(hypothesis.o.proposal(),plan);
  const prediction=hypothesis.o.predict(probes[0]);
  const frozen=JSON.stringify({plan,prediction});
  base.o.predict(recorded);
  const reference=await base.click(recorded);
  base.o.update(reference.frame);
  const {stepIndex,...output}=reference;
  assert.equal(id(output.frame).slice(0,16),events[n-1].frame);
  const arms=[];
  for(const count of [1,2,probes.length]) {
    const {click,view,o,history}=await prefix(n-1);
    assert.equal(history,base.history);
    assert.deepEqual(view,base.view);
    const sequence=[];
    for(const xy of probes.slice(0,count)) {
      const before=o.proposal();
      assert.equal(before.raw.control,String(xy));
      const forecast=o.predict(xy);
      if(!sequence.length) assert.equal(JSON.stringify({plan:before,prediction:forecast}),frozen);
      const next=await click(xy);
      const result=o.update(next.frame);
      assert.deepEqual(next.frames,[view.frame]);
      assert.deepEqual(next.frame,view.frame);
      assert.equal(next.levelsCompleted,view.levelsCompleted);
      assert.equal(next.stepIndex,view.stepIndex+sequence.length+1);
      assert.deepEqual(result.facts,[]);
      assert.equal(result.link,'unreadable');
      assert.equal(result.measurement,'unreadable');
      const following=o.proposal().raw?.control??null;
      assert.notEqual(following,String(xy));
      sequence.push({control:String(xy),changed:result.changed,link:result.link,reading:result.measurement,
        credit:next.levelsCompleted-view.levelsCompleted,following});
    }
    o.predict(recorded);
    const {stepIndex:used,...recovery}=await click(recorded);
    o.update(recovery.frame);
    assert.deepEqual(recovery,output);
    assert.equal(used-stepIndex,count);
    arms.push({tested:count,following:sequence.at(-1).following,extraClicks:used-stepIndex,
      sameOutputExceptStepIndex:true,...(count===probes.length?{sequence}:{})});
  }
  assert.equal(arms.at(-1).following,null);

  const twins=[];
  for(const diagonal of [0,1]) {
    const {view,o,history}=await prefix(n-1);
    assert.equal(history,base.history);
    assert.deepEqual(view,base.view);
    const before=o.proposal(),forecast=o.predict(probes[0]);
    assert.equal(JSON.stringify({plan:before,prediction:forecast}),frozen);
    const result=o.update(activePage(view.frame,probes[0],diagonal));
    assert.equal(result.link,'supported');
    assert.equal(result.measurement,'confirmed');
    assert.equal(result.facts.length,1);
    const [f]=result.facts;
    assert.equal(f.source,plan.raw.source);
    twins.push({diagonal,after:result.after,link:result.link,provisionalValue:f.value});
  }
  assert.notEqual(twins[0].provisionalValue,twins[1].provisionalValue);
  // No new native ticket is issued by this diagnostic. Read specialist
  // verdicts from the revalidated archive only for the original command.
  const m=historical.measures.find(t=>t.n===n);
  assert.equal(m.forecast.control,String(recorded));
  assert.equal(m.afterFrame,id(output.frame).slice(0,16));
  const referenceIndex=ref=>ref?events.find(e=>e.outcome.after===ref).revision:null;
  return {n,history:base.history,plan,prediction,arms,twins,
    historical:{control:String(recorded),before:m.beforeFrame,after:m.afterFrame,
      splitPredictionFrom:referenceIndex(m.forecast.splitEvidence),nativeRecallFrom:referenceIndex(m.nativeRecall),
      split:m.observed.split,reading:m.observed.measurement,value:m.observed.value,
      retainedFrom:m.saved.map(f=>referenceIndex(f.from)),credit:reference.levelsCompleted-base.view.levelsCompleted}};
}
const pairs=[];
for(const offer of otherInterface.falseOffers) pairs.push(await contrast(offer));
assert.deepEqual(pairs.map(p=>p.n),[6,20]);
assert.deepEqual(pairs.map(p=>p.historical.retainedFrom),[[5,6],[19]]);
assert.equal(fixedPrefix.at,24);
console.log(JSON.stringify({pairs,recallControl:{at:fixedPrefix.at,cost:fixedPrefix.cost,
  split:fixedPrefix.observed.split,measurement:fixedPrefix.observed.measurement}},null,2));
