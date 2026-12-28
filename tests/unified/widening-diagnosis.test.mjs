import assert from 'node:assert/strict';
import test from 'node:test';
import {assumptions,vary} from '../../src/gsa/factors/assumption-tests.mjs';
import {components,interventions,separators,localConditions} from '../../scripts/unified/widening-diagnosis.mjs';
import {checkSurvey} from '../../scripts/unified/widening-witness.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

test('conjunctive requirements need not buy an immediate reward, alternatives can interfere',()=>{
  const baseline=[false,false,false];
  const q=vary(baseline,([a,b,c])=>a&&b&&c);
  assert.deepEqual(q.required,[0,1,2]);
  assert.deepEqual(q.examples,[[0,1,2]]);
  assert.deepEqual(q.informative.map(t=>t.length),[1,1,1]);
  assert.equal(q.proposal.cost,3);
  const either=vary(baseline,([a,b,c])=>a||b&&c);
  assert.deepEqual(either.required,[]);
  assert.deepEqual(either.examples,[[0],[1,2]]);
  const exclusive=vary(baseline,([a,b,c])=>a!==b&&c);
  assert.deepEqual(exclusive.reversal,[0,1]);
  assert.deepEqual(exclusive.required,[2]);
  assert.deepEqual(exclusive.examples,[[0,2],[1,2]]);
});
test('do not identify necessity or impossibility from a missing branch, inconsistent evidence or a cut',()=>{
  const q=vary([true,false],([a,b])=>b?a:null);
  assert.equal(q.required,null);assert.equal(q.status,'open');
  const conflicting=q.rows.concat({facts:[true,true],accepted:false,ref:9});
  assert.equal(assumptions(conflicting,[true,false]).status,'contradiction');
  assert.equal(vary([true,true,true],()=>false,{limit:4}).status,'budget');
  assert.equal(vary([false],()=>false).required,null);
});
test('generic finite diagnosis agrees with an exhaustive truth-table reference including nonmonotone cases',()=>{
  for(let word=0;word<256;word++){
    const active=[0,1,2,3,4,5,6,7].filter(i=>word&(1<<i));
    const q=vary([false,false,false],(_,k)=>!!(word&(1<<k)));
    const required=[0,1,2].filter(i=>active.every(k=>k&(1<<i)));
    assert.deepEqual(q.required,active.length?required:null);
    const minimal=active.filter(i=>!active.some(j=>j!==i&&(i&j)===j));
    assert.deepEqual(q.examples.map(r=>r.reduce((n,k)=>n|(1<<k),0)).sort(),minimal);
  }
});
test('the diagnostic is valid on directed abstract transitions without any raster, colors or physical controls',()=>{
  const graph={open:[0,1,2,3,4,5,6],actors:[0,1,2],start:[3,4],
    edges:[[0,3],[1,4],[2,5],[3,5],[4,5]]};
  assert.deepEqual(components(graph,[]).shared,[5]);
  assert.deepEqual(separators(graph),[3,4,5]);
  assert.deepEqual(components(graph,[5]).shared,[]);
  const one={open:[0,1,2,3,4,5],actors:[0,1],start:[2],
    edges:[[0,2],[0,3],[2,1],[3,1]]};
  assert.deepEqual(separators(one),[]);
  assert.deepEqual(interventions(one,[4]).study.required,[]);
});
test('certificates for the public example and the independent admitted experiments reproduce',()=>{
  const t=read(evidence+'U242b-survey.json.gz'),z=read(evidence+'U242b-diagnosis.json.gz');
  assert.equal(t.proof,digest([t.spec,t.report,t.result]));
  assert.equal(t.proof,z.graph.survey);
  assert.equal(z.proof,digest([z.graph,z.terminal]));
  assert.deepEqual(checkSurvey(t.spec,t.report),t.result);
  const {grid,study,contrasts,steps}=z.graph;
  const g={...grid,open:grid.scenes.map(([id])=>id)};
  assert.deepEqual(separators(g),g.cuts);
  assert.deepEqual(interventions(g,g.parked),{study,contrasts});
  for(const t of steps){
    const {regions,shared}=components(g,t.occupied);
    assert.deepEqual(regions.map(r=>r.length),t.sizes);assert.equal(shared.length,t.common);
  }
  assert(steps.some(t=>!t.remaining&&t.issues>0&&!t.common));
  const group=read(evidence+'U240b-effects.json.gz');
  assert.deepEqual(z.terminal,localConditions(group.quizzes));
  assert.equal(group.units.length,207);
});

import {summarize} from '../../scripts/unified/widening-receipts.mjs';
import {analyze} from '../../scripts/unified/widening-withdrawal.mjs';
import {mentors} from '../../scripts/unified/distill-records.mjs';
test('forecast disagreement and refusal use the same ticket, source and native receipt',()=>{
  const {trials,signature,report}=read(evidence+'U242a-observations.json.gz');
  assert.equal(signature,digest([trials,report]));
  assert.deepEqual(summarize(trials),report);
  const s=report[0].stages.at(-1);
  const rejected=s.disputes.filter(x=>x.permit&&x.actual===false);
  assert(rejected.length>=2);
  assert(rejected.every(x=>x.refused.length&&x.score<.5));
  assert(s.disputes.some(x=>x.actual===null));
});
test('withdrawals before the terminal event separate a joint requirement from a proxy',()=>{
  const {p,experiment,findings,proof}=read(evidence+'U242c-withdrawal.json.gz');
  assert.equal(proof,digest([p,experiment,findings]));
  const survey=read(evidence+'U242b-survey.json.gz');
  assert.deepEqual(p.grid,read(evidence+'U242b-diagnosis.json.gz').graph.grid);
  const m=mentors.find(t=>t.code===survey.report.source);
  assert.deepEqual(analyze(p,m,experiment),findings);
  assert(findings.arms.every(t=>t.retained));
  assert(findings.pairs.every(t=>t.identical));
  for(const c of findings.contrasts){
    assert.equal(c.all.required.length,p.blocks.length);
    assert(c.each.some(q=>q.required.length>1&&q.required.length<c.all.required.length));
  }
  assert(findings.arms.some(t=>t.result&&t.common===0&&t.diverged));
  const changed=structuredClone(experiment);
  changed.rows.at(-1).history[1].before='broken';
  assert.throws(()=>analyze(p,m,changed));
});
