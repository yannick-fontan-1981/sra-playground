import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,grain,period} from '../../src/gsa/factors/scene.mjs';
import {measure,vocabulary,check} from '../../src/gsa/factors/comparisons.mjs';
import {pairs,contactFor} from '../../scripts/unified/teach-comparisons.mjs';
import {features} from '../../src/gsa/factors/induction.mjs';

const view=(s,n)=>scan(s.flatMap(row=>Array.from({length:n},()=>row.flatMap(x=>Array(n).fill(x)))));
const dots=Array.from({length:14},(_,j)=>Array.from({length:18},(_,i)=>
  (i%3===1&&j%3===1)?(i===4&&j===4?2:1):0));
test('the unit of observation is constrained by both axes and the whole raster',()=>{
  assert.equal(grain(view(dots,3)),3);
  assert.equal(period(20,16,(x,y)=>y<4?0:x<10?2:1),2);
  assert.equal(period(20,16,(x,y)=>y<4?0:x<11?2:1),1);
  assert.equal(period(20,16,()=>1),4);
});
test('identical relative structures and descriptions across magnifications',()=>{
  const {parts}=measure(view(dots,1));
  const hex=view(dots,2);
  assert.notDeepEqual(measure(hex,true).parts,parts);
  assert.deepEqual(measure(hex).parts,parts);
  assert.equal(parts.length,30);
  const read=(p,f)=>!!(p[1]&(1<<vocabulary.indexOf(f)));
  assert.equal(parts.filter(p=>read(p,'exception')).length,1);
  assert.equal(parts.filter(p=>read(p,'frequent')).length,0);
  assert.deepEqual(measure(view(dots.map(row=>row.map(v=>10-v)),4)).parts,parts);
  assert.equal(vocabulary.length,new Set(vocabulary).size);
  assert(vocabulary.length<=30);
});
const branch=(test)=>({test,then:{belief:.8},else:{belief:.1}});
test('contrast is between distinct objects in one state and rejects an ambiguous effect',()=>{
  const models={base:branch(features[0]),structural:branch(vocabulary[0])};
  const row={i:0,parts:[[1,1],[1,0],[0,0]],checks:[{subject:0,changed:true},{subject:1,changed:false}]};
  const result=pairs([row],models);
  assert.equal(result.n,1);
  assert.equal(result.raw,.5);
  assert.equal(result.structure,1);
  assert.equal(result.combined,1);
  row.checks.push({subject:1,changed:true},{subject:2,changed:false},{subject:2,changed:false});
  const other=pairs([row],models);
  assert.equal(other.n,1);
  assert.equal(other.raw,1);
  assert.notEqual(result.hash,other.hash);
  assert.equal(pairs([{...row,checks:row.checks.slice(0,1)},{...row,checks:row.checks.slice(-1)}],models).n,0);
});
test('only transferable response estimates may be transmitted',()=>{
  const prior=contactFor('CAVA');
  assert.equal(check(prior),prior);
  assert.throws(()=>check({...prior,code:'CAVA'}));
  assert.throws(()=>check({...prior,structural:branch('position')}));
  assert.throws(()=>contactFor('unknown-source'));
});
