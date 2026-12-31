import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/indicator-transfer.mjs';
import {exercise} from '../../scripts/unified/history-study.mjs';
import {options,run} from '../../scripts/unified/history-revision.mjs';
import {explanations,reinterpret} from '../../src/gsa/knowledge/atlas/history-revision.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';

const base=read('docs/unified/evidence/U715b-crossings.json.gz');
const w=base.worlds[0];
const question=(law,k='full',lane='long')=>run(w,base.results[0].rows.find(t=>t.law===law&&t.lane===lane),k,true);

test('the condition of an arrival need not be the shortest compatible one',()=>{
  assert.deepEqual(explanations('212',4),['12','212']);
  assert.deepEqual(explanations('12',4),['2','12']);
  assert.deepEqual(explanations('22',4),['22']);
  assert.deepEqual(explanations('111',4),[]);
  assert.deepEqual(explanations('2121212',3),[]);
});

test('an inconsistency reopens the law while keeping the continuation and confirmed facts',()=>{
  const a=question('12/21'),b=question('12/21','previous');
  assert(a.credit&&!b.credit);
  assert.equal(a.revised,6);
  assert.deepEqual(a.commands.slice(0,6),b.commands.slice(0,6));
  assert.notDeepEqual(a.commands[6],b.commands[6]);
  assert.equal(a.log[5].before.application.prediction,0);
  assert.equal(a.log[5].after.reply.history.effect,1);
  assert.equal(a.log[6].before.application.selected.scope.mode,'provisional');
  assert.equal(a.log[6].before.application.selected.scope.period,0);
  const group=a.log[8].before.application.selected.scope;
  assert.deepEqual(group.fit.assignment,['12','21','12']);
  assert.equal(group.period,2);
  assert(a.checked>0&&a.checked===a.correct);
  assert.equal(a.memory,undefined);
  assert.deepEqual(a.spent.search,b.spent.search);
  assert(a.peak<=32&&!a.cuts);
});

test('direct calculation agrees, withdrawing the shared explanation changes a real action',()=>{
  const full=question('12/21'),direct=question('12/21','direct');
  const without=exercise(w.m,['12','21'],full.budget,
    {...options.full,withdraw:['reasoning.abduction.parsimonious']},true);
  assert.deepEqual(full.commands,direct.commands);
  assert.deepEqual(without.commands,question('12/21','noCover').commands);
  assert(without.credit&&without.commands.length>full.commands.length);
  assert(without.spent.probes>full.spent.probes);
  assert(full.terms.includes('reasoning.abduction.parsimonious'));
  assert(full.terms.includes('reasoning.induction.period'));
  assert(!without.terms.includes('reasoning.abduction.parsimonious'));
});

test('a longer explanation can repair an invariant rule without inventing a recurrence',()=>{
  const full=question('2211');
  assert(full.credit&&!question('2211','noSpan').credit);
  assert.equal(full.repeated,0);
  assert.deepEqual(full.log[10].before.application.selected.live,[[2,2,1,1]]);
  assert.equal(question('1122').lack,'no-experiment-budget');
  assert.equal(question('1122').spent.probes,initialEffort().probes);
});

test('no unrelated controller or unobserved interval can complete an inferred cycle',()=>{
  const model=reinterpret(options.full,3);
  model.interrupt();
  const meter=measure(initialEffort());
  assert.equal(model.proposal([],1,3,meter).lack,'unmeasured-interval');
  assert.throws(()=>reinterpret({historyBank:[{}],enumerateHistory:true},3));
});
