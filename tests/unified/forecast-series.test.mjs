import test from 'node:test';
import assert from 'node:assert/strict';
import {windowOf,series} from '../../src/gsa/factors/forecast-series.mjs';
import {assess} from '../../scripts/unified/expiry-results.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {planFile,resultsFile} from '../../scripts/unified/expiry.mjs';

const rules={advance:(x,d)=>x+d>=0?x+d:undefined,complete:x=>x===4,opening:0,
  time:{duration:3,remaining:2}};

test('a valid last action can win and stop the series before a deadline would restart it',()=>{
  const win=series(1,[1,2,1],rules);
  assert.equal(win.length,2);
  assert.deepEqual(win[1],{state:4,credit:true,due:true,hazard:false,restart:false});
  const late=series(1,[1,2,1],{...rules,lateCredit:true});
  assert.equal(late[1].state,0);assert.equal(late[2].state,1);
  assert.equal(windowOf(),undefined);
});
test('contact and depletion can separately explain a return to the opening',()=>{
  const steps=series(1,[-2,1,1,1],rules);
  assert.deepEqual(steps.map(t=>t.state),[0,1,2,0]);
  assert.deepEqual(steps.map(t=>t.hazard),[true,false,false,false]);
  assert.deepEqual(steps.map(t=>t.due),[false,false,false,true]);
  assert.deepEqual(series(1,[1,1],{...rules,time:undefined}).map(t=>t.state),[2,3]);
});
test('expiry experiment counts every intervention, including missing displays and adverse terminal outcomes',()=>{
  const design=read(planFile),book=read(resultsFile);
  assert.deepEqual(assess(design,book.records),book);
  const {summary:s}=book;
  assert.deepEqual([s.episodes,s.n,s.pairs,s.strict.local,s.allActions],[234,448,214,90,29248]);
  assert.throws(()=>assess(design,book.records.slice(1)));
  const copy=structuredClone(book.records);
  copy[0].outcomes[0].changes.at(-1).after='corrupt';
  assert.throws(()=>assess(design,copy));
});
