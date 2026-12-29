import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TerminalMemory,terminalRules,votes,holds} from '../../src/gsa/factors/terminal-conditions.mjs';
import {study,budgets} from '../../scripts/unified/terminal-dose.mjs';

const row=(x,won=0)=>({mask:Number(x>3),values:[x,2*x],won});
test('a finishing action contrasts with successful intermediate gestures, not only refusals',()=>{
  const m=new TerminalMemory();
  for(const x of [1,2,3])m.record(row(x),false);
  assert.equal(m.model().unique.length,0);
  m.record(row(4),true);
  const {unique,tested}=m.model();
  assert(tested>unique.length&&unique.length>0);
  assert(votes(unique,row(4),[1])[0].score>votes(unique,row(1),[1])[0].score);
  assert.equal(votes(unique,row(4),[0])[0].score,0);
  assert.throws(()=>votes(unique,row(4),[1,0]));
});
test('equivalent or complemented partitions of previous outcomes count only once',()=>{
  const rows=[row(2),row(4,1),row(2),row(4,1)];
  const {unique}=terminalRules(rows);
  assert.equal(unique.length,1);
  assert.equal(holds({values:[null]},{op:'below',j:0,value:1}),undefined);
});
test('an online prediction cannot depend on a held-out fork or a future positive example',()=>{
  const baseline=[[{...row(1),value:1},{...row(2),value:0}]];
  const e=[...baseline,[{...row(4,1),value:2},{...row(2),value:0}]];
  const report=study([{code:'held',episodes:[e]}],[{test:['held'],donors:[]}]);
  assert.equal(report.totals.signalled,0);
  assert.equal(report.totals.learned,1);
  assert.equal(report.combined.length,budgets.length*2);
  for(const t of report.combined)assert.equal(t.exact,.5);
  assert.throws(()=>study([{code:'held',episodes:[e]}],[{test:['held'],donors:['held']}]));
});
test('a finite memory retains evidence across successive completions without crossing worlds',()=>{
  const a=new TerminalMemory(9),b=new TerminalMemory(9);
  for(let i=0;i<54;i++)a.record(row(i),i%12===0);
  assert.equal(a.rows.length,9);assert(a.cases>=1);
  assert.equal(a.cases,a.rows.filter(t=>t.won).length);
  assert.equal(b.model().unique.length,0);
  assert.equal(b.cases,0);
});
