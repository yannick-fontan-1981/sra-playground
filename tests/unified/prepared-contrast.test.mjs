import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {prepareContrast,contingentChoices} from '../../src/gsa/knowledge/common/prepared-contrast.mjs';
import {account,limits} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {begin,conclude} from '../../src/gsa/knowledge/common/exchange-probes.mjs';
import {panel,readback} from '../../scripts/unified/relational/exchange-worlds.mjs';
import {run,analyze,entry} from '../../scripts/unified/relational/exchange-trial.mjs';

const examples=panel('mechanics-only-two-open',2);
test('an unpaid expansion cannot keep a fortunate earlier hypothesis',()=>{
  const q={starts:[1,2],project:i=>({i,continuations:[3,4]}),
    forecast:({i},j)=>({first:i,second:j,common:j,possibility:[0,1],risk:0,switches:i})};
  const p=prepareContrast(q);
  assert.deepEqual([p.best.first,p.best.second],[1,4]);
  assert.equal(prepareContrast({...q,project:i=>i===2?undefined:q.project(i)}),undefined);
  assert.equal(prepareContrast({...q,forecast:(t,j)=>j===4?undefined:q.forecast(t,j)}),undefined);
});
test('a distinction in predicted readings need not change a decision',()=>{
  const choice=[[true,false],[true,true],[true,false]];
  assert.equal(contingentChoices(choice,[4,5,6]).covered,contingentChoices(choice,[4,4,4]).covered);
  choice[2]=[false,true];
  assert.equal(contingentChoices(choice,[4,5,6]).covered,3);
  assert.equal(contingentChoices(choice,[4,4,4]).covered,2);
  assert.throws(()=>contingentChoices(choice,[4,null,3]));
});
test('measurements which come too late or are immaterial must not displace the goal',()=>{
  for(const t of examples.filter(w=>['short','too-late','unnecessary','indistinguishable'].includes(w.family))){
    const s=begin(t.input);
    assert.deepEqual(s.pulse,[]);
    assert.notEqual(conclude(s,null).choice,null);
  }
  const lost=examples.find(t=>t.family==='short'&&begin(t.input,'unguarded').pulse.length);
  assert(lost);
  const x=begin(lost.input,'unguarded');
  assert.equal(conclude(x,readback(lost,x.pulse)).stop,'too-late');
});
test('unknown dynamics cannot enter the forecast even indirectly',()=>{
  const cohort=examples.filter(x=>x.index===0&&x.family==='blank');
  const p=cohort.map(x=>begin(x.input));
  assert.equal(new Set(p.map(t=>JSON.stringify(t.pulse))).size,1);
  assert.equal(p[0].pulse.length,2);
  const replies=cohort.map((x,i)=>readback(x,p[i].pulse));
  assert(new Set(replies.map(String)).size>1);
  assert(new Set(replies.map((r,i)=>conclude(p[i],r).choice)).size>1);
});
test('bounded episode charges match the ceiling of the native reader',()=>{
  const native=initialEffort();
  for(const [name,value]of Object.entries(limits))assert.equal(value,native[name]);
  const meter=account();
  meter.start();meter.debit({branches:32,walks:8});
  assert.throws(()=>meter.debit({branches:1}));
  meter.start();assert.throws(()=>meter.debit({walks:1}));
  assert.throws(()=>meter.debit({search:-1}));
  assert.equal(meter.report().spent.walks,8);
});
test('ten isolated arms reproduce the attainable envelope on two development examples',async()=>{
  const bundle=entry();
  assert.equal(bundle.manifest.listing.length,4);
  assert(!bundle.manifest.listing.some(([k])=>k.includes('assignments')||k.endsWith('.json')));
  const groups=await run(examples,bundle),report=analyze(examples,groups);
  assert.equal(report.total.active.cases,144);
  assert(report.first.required!=null);
  assert(report.first.adverse!=null);
  assert(report.total.active.success>report.total.immediate.success);
  assert.equal(report.total.active.steps,report.total.deaf.steps);
});
