// Balanced development cases. The script controls all navigation, the
// observer proposes only read centres and conditional answers.
import assert from 'node:assert/strict';
import {observer} from './observateur.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {layouts,fixture,one,open,replay,scored} from './montage.mjs';

const flags=[false,true], bits=[0,1];
const counts={},samePast=new Map(),examples={};
const increment=(object,key)=>object[key]=(object[key]??0)+1;
const totals={};
const receipt=[];
function summarise(s,results,valid) {
  for(const [variant,status] of Object.entries(results)) {
    const table=s[variant]??={};
    const key=status==='abstain'?(valid?'costly':'useful'):
      !valid?'unjustified':status;
    increment(table,key);
  }
}
function verifyFuture(run) {
  const t=run.trace.at(-1);
  const prefix=id(run.trace.map(({pre,xy})=>[pre.frame,xy]));
  const forecast=id([t.pre,t.forecast]);
  if(samePast.has(prefix)) {
    assert.equal(samePast.get(prefix),forecast);
    increment(totals,'identicalForecasts');
  } else samePast.set(prefix,forecast);
}
function test(params) {
  const {early,gate,request,subset,values}=params;
  const g=fixture(params);
  const initial=observer(g.initial).before();
  const idx=c=>g.reads.findIndex(r=>String(r.xy)===c);
  const first=idx(initial.read.control),fallback=idx(initial.raw.control);
  assert.ok(first>=0 && fallback>=0);
  assert.equal(initial.cues.length,Number(early));
  const key=(early?'known':'late')+'_'+gate;
  const row=counts[key]??={};
  increment(row,'n');
  if(first!==fallback) {
    increment(row,'changedFirst');
    assert.equal(g.reads[first].source,request);
    assert.notEqual(g.reads[fallback].source,request);
    assert.ok(early);
  }
  const eligible=g.reads[first].source===request;
  if(eligible) increment(row,'firstRelevant');
  if(g.reads[fallback].source===request) increment(row,'rawFirstRelevant');
  const probe=replay(g,[...one(first),open()]);
  verifyFuture(probe);
  const observed=probe.trace[2].pre;
  assert.equal(observed.read.source,probe.trace[0].pre.raw.alternatives.find(a=>
    a.control===String(g.reads[1-first].xy)).source);
  assert.equal(observed.answer.focus,null);
  assert.equal(observed.facts.length,1);
  assert.equal(observed.purpose,!early?'unmeasured_subject':'test_access_or_extend_coverage');
  const unlocked=probe.mode==='choices';
  assert.equal(unlocked,gate==='one');
  if(unlocked) {
    increment(row,'openedAfterOne');
    const earlyScores=scored(g,probe);
    assert.equal(earlyScores.focus,eligible?'right':'abstain');
    assert.equal(earlyScores.raw,'abstain');
    summarise(row.single??={},earlyScores,eligible);
    if(eligible) {
      assert.equal(probe.plan.answer.proof.returned,probe.trace[0].outcome.after);
      increment(row,'twoGesturesSaved');
    }
  } else {
    assert.equal(probe.trace.at(-1).outcome.changed,false);
    assert.deepEqual(probe.plan,observed);
    increment(row,'wastedOpening');
  }
  // When the tie is broken differently, actually test the other read
  // from the same public prefix, including opening and the next decision.
  if(first!==fallback) {
    const alternative=replay(g,[...one(fallback),open()]);
    assert.deepEqual(alternative.trace[0].pre,probe.trace[0].pre);
    assert.equal(alternative.mode,probe.mode);
    if(unlocked) {
      assert.equal(scored(g,alternative).focus,'abstain');
      increment(row,'firstChoiceRescuedReply');
    } else {
      assert.equal(alternative.plan.purpose,'possible_requested_value');
      const finish=replay(g,[...one(fallback),...one(first),open()]);
      assert.equal(scored(g,finish).focus,'right');
      increment(row,'bothOrdersSucceed');
    }
  }

  // Parallel prefix with no early opening attempt. Identical through
  // the return from the first read. Both gates must now open.
  const complete=replay(g,[...one(first),...one(1-first),open()]);
  verifyFuture(complete);
  assert.deepEqual(complete.trace.slice(0,2),probe.trace.slice(0,2));
  assert.deepEqual(complete.trace[2].pre,observed);
  assert.equal(complete.plan.facts.length,2);
  const a=complete.plan.answer;
  const used=complete.trace[eligible?0:2].outcome;
  assert.equal(a.proof.returned,used.after);
  assert.equal(a.proof.prior,used.before);
  assert.equal(a.proof.source,used.facts.at(-1).source);
  if(early) assert.equal(initial.cues[0],a.target);
  assert.equal(a.focus,String(g.answer));
  assert.equal(a.strictWithoutOthers,null);
  const results=scored(g,complete);
  assert.equal(results.raw,subset?'abstain':'right');
  assert.equal(results.focus,'right');
  summarise(row.complete??={},results,true);
  const stratum=subset?'absent':values[0]===values[1]?'equal':'distinct';
  increment(totals,stratum);
  if(stratum==='equal') {
    assert.equal(complete.plan.facts[0].value,complete.plan.facts[1].value);
    assert.notEqual(complete.plan.facts[0].source,complete.plan.facts[1].source);
  }

  // A failed gate probe costs one additional dispatch. Restore that fork
  // separately on a subset so the counted cost is witnessed as well.
  if(!unlocked && !examples[key]) {
    const delayed=replay(g,[...one(first),open(),...one(1-first),open()]);
    assert.deepEqual(delayed.plan,complete.plan);
    assert.equal(delayed.trace.length,complete.trace.length+1);
    assert.equal(scored(g,delayed).focus,'right');
  }
  const record={params,initial:id(initial),raw:initial.raw.control,read:initial.read.control,
    firstRequestKnown:early,oneVisit:{history:probe.history,opened:unlocked,
      answer:probe.plan.answer.focus,reason:probe.plan.answer.why},
    bothVisits:{history:complete.history,strict:a.raw,focus:a.focus,proof:a.proof.returned}};
  if(!examples[key] && (!early || first!==fallback) && (early || !eligible)) examples[key]=record;
  receipt.push(record);
}

for(const layout of layouts) for(const early of flags) for(const gate of ['one','both'])
for(const cross of flags) for(const request of bits) for(const swap of flags)
for(const a of bits) for(const b of bits) for(const subset of (a===b?[false]:flags))
  test({...layout,early,gate,cross,request,swap,values:[a,b],subset});

assert.equal(receipt.length,768);
assert.equal(counts.known_one.firstChoiceRescuedReply,96);
assert.equal(counts.late_one.single.focus.useful,96);
assert.equal(counts.known_one.single.focus.right,192);
assert.equal(counts.known_both.bothOrdersSucceed,96);
assert.equal(Object.keys(examples).length,4);
assert.ok(totals.identicalForecasts>0);
console.log(JSON.stringify({cases:receipt.length,digest:id(receipt),totals,counts,examples},null,2));
