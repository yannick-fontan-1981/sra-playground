import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {corpus} from '../../scripts/unified/expansion-coverage.mjs';
import {addition,verifyLinks,manifest,orderAdditions} from '../../scripts/unified/teaching-register.mjs';
import {conditionalReview} from '../../scripts/unified/teaching-preconditions.mjs';
import {decisionsOf} from '../../scripts/unified/widening-pairs.mjs';
import {archive,reference} from '../../scripts/unified/teaching-sources.mjs';
import {loadBook,prompt,study} from '../../scripts/unified/teaching-cycle.mjs';

const version=read(evidence+'U442f-fulfillment.json');
const {code}=version,book=loadBook(code);
const data=read(archive+'decisions/'+code+'.json.gz');
const {events}=data;
const value=(e,id)=>e.observation.returns.find(t=>t.id===id)?.actual;
const reg=read('docs/unified/distillation/admissions/'+code+'.json');
test('the recovered diagnostic has one checked record per actual gesture and public response',async()=>{
  assert.equal(reg.exposure,'open-diagnostic');
  const row=addition(reg),r=reference(code);
  assert.equal(row.source,version.records.all.hash);
  assert.equal(reg.source,book.path);
  assert.equal(row.summary.images,540);
  assert.equal(row.summary.decisions,524);
  assert.equal(row.summary.rules,35);
  assert.equal(row.summary.consultations,524);
  assert.deepEqual(row.summary.mistakes,[141,307]);
  assert.equal(row.summary.forks,1244);
  assert.equal(row.summary.open.unpaired,0);
  assert.equal(row.summary.open.undo+row.summary.open.reset,row.summary.forks);
  assert.equal(decisionsOf(code).length,row.actions);
  assert.equal(read(manifest).rows.filter(t=>t.code===code).length,1);
  await verifyLinks([row]);
  assert.equal(digest(study(r,book,conditionalReview())),digest(data));
});
test('two refused positions become reachable after changing the phase and repeating the attempt',()=>{
  for(const i of [140,306]){
    const [first,prepare,retry]=events.slice(i,i+3);
    assert(first.assessment.revise.includes('issued-poses'));
    assert.equal(prepare.proposal.role,'cadence');
    assert.deepEqual(first.proposal.action,retry.proposal.action);
    assert.deepEqual(first.proposal.facts.issued,retry.proposal.facts.issued);
    assert(retry.assessment.retained.includes('issued-poses'));
  }
});
test('a frame inside the packet can contradict both stable readings',()=>{
  const fleeting=events.filter(t=>t.observation.detail.transitory);
  assert.deepEqual(fleeting.map(t=>t.proposal.index),[203,207,208,365]);
  for(const e of fleeting){
    assert(e.observation.detail.restored);
    assert.equal(value(e,'remote'),false);
    assert.equal(value(e,'remote-any-frame'),true);
    const film=e.observation.detail.images;
    assert.equal(film[0].hash,film.at(-1).hash);
    assert(film.some(t=>t.hash!==film[0].hash));
  }
  assert.equal(value(fleeting.at(-1),'transient'),true);
});
test('the downward forecast was issued by the pilot and the partial sighting keeps identity open',()=>{
  const d=events[458];
  assert.equal(d.proposal.step,127);
  assert.equal(d.proposal.level,6);
  assert.deepEqual(d.proposal.facts.forecast.body,[21,33]);
  assert.deepEqual(value(d,'secondary'),d.proposal.facts.forecast.body);
  assert.deepEqual(events[457].proposal.facts.forecast.body,[21,29]);
  for(const i of [508,511]){
    const e=events[i];
    assert.equal(value(e,'visible-at-destination'),2);
    assert.equal(value(e,'issued-poses'),null);
    assert(e.assessment.pending.includes('issued-poses'));
    assert(e.assessment.revise.includes('visible-at-destination'));
    assert(events[i+1].assessment.retained.includes('issued-poses'));
  }
});
test('a prompt omits observation, branch outcome and success, and a rule cannot be removed',()=>{
  const r=reference(code),before=prompt(r,458);
  for(const t of before.alternatives)assert.deepEqual(Object.keys(t).sort(),['command','kind']);
  assert(!('packet' in before||'credit' in before||'after' in before));
  const wrong=structuredClone(book);
  wrong.levels[0].program=wrong.levels[0].program.split(' ').slice(1).join(' ');
  assert.throws(()=>study(r,wrong,conditionalReview()));
  assert.throws(()=>addition({...reg,session:'changed'}));
});
test('enrollment cannot renumber earlier models when a code sorts first',()=>{
  const pairs=corpus();
  assert.equal(pairs[207].origin,'M0R0/1');
  assert.equal(pairs[213].origin,'M0R0/7');
  assert.equal(pairs[reg.firstIndex-1].origin,code+'/1');
  assert.equal(pairs[225].origin,code+'/12');
  const old={links:[{index:1}]};
  assert.throws(()=>orderAdditions([old,old],207));
  assert.throws(()=>orderAdditions([old,{...old,firstIndex:210}],207));
  assert.equal(orderAdditions([{...old,firstIndex:209},old],207)[0],old);
});
