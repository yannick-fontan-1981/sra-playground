import assert from 'node:assert/strict';
import test from 'node:test';
import {fit,project,summary} from '../../scripts/unified/glyph-forecast.mjs';
import {evidence,digest,read} from '../../scripts/unified/harness.mjs';
import {parse,observations} from '../../scripts/unified/glyph-forks.mjs';
import {chart} from '../../scripts/unified/glyph-chart.mjs';
import {assess} from '../../scripts/unified/bounded-words.mjs';
import {folder} from '../../scripts/unified/oracle-archive.mjs';

const data=read(observations),results=read(evidence+'U179-predictions.json.gz');
test('every word in the declared domain has a consistent public prefix and terminal observation',()=>{
  const receipts=read(evidence+'U176f-words.json.gz');
  assert.equal(results.control,digest(receipts));
  assert.equal(digest(assess(read(folder+'bounded-words.json'),receipts.runs)),results.control);
  assert.deepEqual(receipts.totals,{trials:252,gestures:5376,wins:15,errors:0});
  assert.deepEqual(receipts.rows.map(q=>q.visual),[2,3,3,2,1,1]);
  assert.deepEqual(results.openings.map(q=>q.plans),receipts.rows.map(q=>q.wins));
});
test('a pair of opposing flows is insufficient to learn its signed direction',()=>{
  const prefix=results.calibration.slice(0,6);
  const before=fit(data,prefix).book;
  const link=[...before.study.examples.values()].find(t=>t.roles.length>1);
  assert(link);
  assert.equal(before.law(link),undefined);
  const claim=before.study.effects.predict([link],link.roles[0]);
  assert(claim.possible.some(q=>q.name==='positions'&&!q.tested));
  const after=fit(data,results.calibration).book;
  const fact=after.law(link);
  assert.equal(fact.kept,true);
  assert.deepEqual(fact.effect,[-6,6]);
  for(const c of fact.causes){
    assert(c.proof.some(v=>v.source.ref.turn===7));
    assert(c.proof.every(v=>v.source.ref.mode==='endpoints'&&v.source.ref.turn<=7));
  }
});
test('stable observations suffice to predict both actions at every held-out decision',()=>{
  assert.equal(digest(data),results.source);
  const {book}=fit(data,results.calibration);
  assert.deepEqual(book.study.contrasts(),results.comparisons);
  assert.equal(results.comparisons.length,3);
  const held=results.records.filter(t=>t.later);
  assert.equal(held.length,44);
  assert.equal(new Set(held.map(t=>data.rows[t.i].before)).size,22);
  assert.deepEqual(summary(held),results.heldOut);
  assert.equal(results.heldOut.novelComposition,31);
  for(const t of held){
    assert(!t.used);
    const row=data.rows[t.i],g=parse(data.states[row.before]);
    const p=project(g,g.directions.indexOf(row.action),book);
    assert.deepEqual(p.values,t.actual);
    assert.equal(p.safe,t.advanced);
    if(t.stock)assert.deepEqual(p.stock,t.stock);
  }
  assert.equal(book.study.at,7);
  const ties=held.filter(t=>String(t.rival.values)===String(t.actual));
  assert.deepEqual([ties.filter(t=>t.credit).length,ties.filter(t=>!t.advanced).length,
    ties.filter(t=>t.stock&&!t.credit).length],[2,2,2]);
  assert.equal(results.heldOut.distinguishedByStock,2);
  assert(chart(results,data).includes('<svg'));
});

import {evaluate as compareGlyphs} from '../../scripts/unified/glyph-ablation.mjs';
test('two independent bindings can each preserve a trajectory in the absence of the other',()=>{
  const a=compareGlyphs(read(evidence+'U179g-results.json.gz'),data,results);
  assert.equal(digest(a),digest(read(evidence+'U179g-comparisons.json')));
  assert.equal(a.steps,866);
  assert.deepEqual(a.tests.map(t=>t.levels.values),[[4,6,6,6],[0,6,6,6]]);
  const stable=a.rows.filter(t=>t.policy.endsWith('withoutglyphfilm')).find(t=>t.readings.length);
  assert.equal(stable.readings.length,23);
  assert.equal(stable.isolated,0);
  assert(stable.readings.every(t=>t.checked));
  assert.equal(stable.matches,17);
  const command=a.rows.find(t=>t.policy.endsWith('withoutprefixmemory')&&t.responses.length);
  assert(command.equal);
  assert.equal(command.responses.length,42);
});
