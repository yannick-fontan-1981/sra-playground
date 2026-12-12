// Single-premise interventions and counterexamples on known development material.
import assert from 'node:assert/strict';
import {observe} from './observateur.mjs';
import {compareExpectations} from '../../../../src/sic/expected-coherence.ts';
import {build} from './scenes.mjs';

function step(o,xy,rows) {
  const pre=o.consider(),prediction=o.predict(xy),outcome=o.update(rows);
  return {pre,prediction,outcome};
}
const passive=(o,rows)=>step(o,[0,0],rows);
const checks=[];
for(const page of [true,false]) for(const cue of ['rim','inset']) {
  const fixture=opts=>build({page,cue,...opts});
  const g=fixture({}), [first,second]=g.reads;
  const learn=o=>{
    for(const r of g.reads) {
      step(o,r.xy,r.after);
      passive(o,g.initial);
    }
    assert.equal(o.consider().facts.length,2);
  };
  const observeFirst=r=>{
    const o=observe(g.initial);
    return step(o,first.xy,r);
  };

  // Pre-click relation changed, identical point and pixels returned. Reject
  // the contradictory prediction even though the returned emblem is readable.
  const other=fixture({cross:true});
  const a=observeFirst(first.after);
  const b=step(observe(other.initial),first.xy,first.after);
  assert.notEqual(a.prediction.link.source,b.prediction.link.source);
  assert.equal(a.outcome.after,b.outcome.after);
  assert.equal(b.outcome.link,'contradicted');
  assert.deepEqual(b.outcome.facts,[]);

  // A control can change destination while the set of subjects remains stable.
  const switched=observe(g.initial);
  step(switched,first.xy,first.after);
  passive(switched,other.initial);
  const trial=step(switched,first.xy,other.reads[0].after);
  assert.equal(trial.pre.decision.control,String(first.xy));
  assert.equal(trial.outcome.facts.length,2);
  assert.equal(trial.outcome.facts[0].control,trial.outcome.facts[1].control);
  assert.notEqual(trial.outcome.facts[0].source,trial.outcome.facts[1].source);

  // Suspend a contradicted link. Do not discard an independent value.
  const broken=observe(g.initial);
  step(broken,second.xy,second.after); passive(broken,g.initial);
  const bad=step(broken,first.xy,fixture({fault:'wrong'}).reads[0].after);
  assert.deepEqual(bad.outcome.facts,bad.pre.facts);
  passive(broken,g.initial);
  const retry=step(broken,first.xy,first.after);
  assert.equal(retry.pre.decision,null);
  assert.equal(retry.outcome.link,'suspended');
  assert.deepEqual(retry.outcome.facts,bad.pre.facts);

  // Same predicted subject with a different value. Keep the other source,
  // quarantine this one, refuse to overwrite it even after a later repetition.
  const conflict=observe(g.initial);
  learn(conflict);
  const c=step(conflict,first.xy,fixture({values:[1,1]}).reads[0].after);
  assert.equal(c.outcome.link,'supported');
  assert.equal(c.outcome.measurement,'conflict');
  assert.deepEqual(c.outcome.facts,[c.pre.facts[1]]);
  passive(conflict,g.initial);
  const recheck=step(conflict,first.xy,first.after);
  assert.equal(recheck.pre.decision,null);
  assert.equal(recheck.outcome.measurement,'disputed');
  passive(conflict,g.final);
  assert.equal(conflict.consider().decision,null);

  const inert=observe(g.initial);
  const attempt=step(inert,first.xy,g.initial);
  assert.equal(attempt.pre.decision.control,String(first.xy));
  assert.equal(attempt.outcome.link,'unreadable');
  assert.deepEqual(attempt.outcome.facts,[]);
  assert.equal(inert.consider().decision.control,String(second.xy));

  // The very same status mark as the mark-only case, now framed.
  // Giving the bar a closed surround fools the local patch test.
  // Request the OTHER subject to expose false claims of full coverage.
  const marked=fixture({fault:'mark',request:1});
  const patch=marked.reads[0].after;
  for(let y=28;y<=34;y++) for(let x=34;x<=46;x++) if(patch[y][x]===1) patch[y][x]=14;
  const provisional=observe(marked.initial);
  const mimic=step(provisional,first.xy,patch);
  assert.equal(mimic.outcome.measurement,'confirmed');
  passive(provisional,marked.initial);
  step(provisional,second.xy,second.after);
  passive(provisional,marked.final);
  const assessment=provisional.consider();
  assert.equal(assessment.facts.length,2);
  assert.deepEqual(assessment.support.map(s=>s.matches.length),[0,1]);
  assert.equal(assessment.decision,null);

  // Cost of the coverage check. Replace just the unrequested value with a
  // distractor. The requested subject still has its own unique correct answer.
  const subset=fixture({request:1});
  const distractors=fixture({fault:'unrelated'}).final;
  const subsetObserver=observe(subset.initial);
  learn(subsetObserver);
  const [left]=subset.choices;
  for(let y=left[1]-6;y<=left[1]+6;y++)
    for(let x=left[0]-6;x<=left[0]+6;x++) subset.final[y][x]=distractors[y][x];
  passive(subsetObserver,subset.final);
  const limited=subsetObserver.consider();
  assert.deepEqual(limited.support.map(s=>s.matches.length),[0,1]);
  assert.equal(limited.decision,null);
  function bypass(plan) {
    return compareExpectations({...plan.bank,links:[],sources:plan.facts.map(f=>f.source)},
      plan.facts,new Set()).control;
  }
  assert.equal(bypass(limited),String(subset.answer));
  assert.equal(bypass(assessment),String(marked.answer));

  // Two capabilities not demonstrated by the balanced positive fixtures.
  // (1) A visible answer for a single measured subject still fails full coverage.
  const incomplete=observe(g.initial);
  step(incomplete,first.xy,first.after);
  passive(incomplete,g.final);
  assert.equal(incomplete.consider().facts.length,1);
  assert.equal(incomplete.consider().decision,null);

  // (2) In an alternative task the header may name the subject to EXCLUDE.
  // The exact same public prefix supports both objectives. Explicitly count
  // our false proposal for this rival convention, without inventing a credit.
  const rival=observe(g.initial);
  learn(rival); passive(rival,g.final);
  const original=rival.consider();
  const selected=original.decision.control;
  assert.equal(selected,String(g.answer));
  const reject=String(g.choices[1]);
  assert.notEqual(selected,reject);
  const idle=step(rival,at(selected),g.final);
  assert.equal(idle.outcome.changed,false);
  assert.equal(idle.outcome.reply,'no_immediate_progress');
  assert.deepEqual(rival.consider().facts,original.facts);
  assert.equal(rival.consider().decision,null);
  // A separate request is not poisoned by the failure of the previous point.
  const otherDemand=fixture({request:1});
  passive(rival,otherDemand.final);
  assert.equal(rival.consider().decision.control,String(otherDemand.answer));
  checks.push({page,cue,linkReversal:true,commandReused:trial.pre.decision.control,
    brokenLink:retry.outcome.link,conflict:c.outcome.measurement,
    preserved:c.outcome.facts.length,missingOther:'abstain',nextAfterInert:inert.consider().decision.control,
    framedMark:{localFalsePositive:true,matches:assessment.support.map(s=>s.matches.length),reply:null},
    absentUnrequestedValue:{withoutCheck:bypass(limited),withCheck:null,expected:String(subset.answer)},
    incompatibleConvention:{selected,expected:reject,falseReply:true,repeatedAfterNoChange:false,otherDemandPreserved:true}});
}
function at(s) {return s.split(',').map(Number);}
console.log(JSON.stringify(checks,null,2));
