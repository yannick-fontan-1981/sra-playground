import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {score,paired} from '../../scripts/unified/contact-trials.mjs';
import {destinations} from '../../src/gsa/factors/inferred-arrangements.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems} from '../../src/gsa/factors/marks.mjs';

const arms=tag=>read('docs/unified/evidence/U'+tag+'-contacts.json.gz').arms;
test('Walking over a place is compatible with an additional receiving role',()=>{
  const rows=Array.from({length:15},()=>Array(15).fill(2));
  for(const [y,x,c]of [[4,1,3],[4,4,8],[4,10,5],[10,10,9]])rows[y][x]=c;
  const m=emblems(tiles({rows,w:15,h:15},3,[0,0]));
  const actor=m.at([0,1]),items=[m.at([1,1])];
  const grounds=new Set([m.at([0,0]).code,m.at([3,1]).code]);
  const base=destinations(m,actor,items,grounds);
  const broader=destinations(m,actor,items,grounds,{coexist:true});
  assert.deepEqual(base.map(t=>t.target),[[18]]);
  assert.deepEqual(broader.map(t=>t.target[0]).sort((a,b)=>a-b),[8,18]);
  assert.deepEqual(destinations(m,actor,items,grounds,{coexist:true,unique:true}),[]);
});
test('The overlapping meaning and a paid restoration interact on a reachable sequence',()=>{
  const [base,restore]=arms('621a'),[same,marked,open]=arms('622a'),[dual,one,both]=arms('622b');
  const paths=x=>x.rows.map(t=>t.hash);
  assert.deepEqual(paths(restore),paths(same));
  assert.deepEqual(paths(marked),paths(open));
  assert.deepEqual(paths(open),paths(both));
  for(const a of [base,restore,dual,one,both])assert.deepEqual(score(a.rows),a.total);
  assert.deepEqual([base,restore,dual,both].map(x=>x.total.won),[3,7,3,9]);
  assert.equal(both.total.won-restore.total.won-dual.total.won+base.total.won,2);
  assert.equal(one.total.won,7);
  assert.equal(open.total.finished,1);
  assert.deepEqual(paired(same,open),open.changes);
  const change=open.changes.find(t=>t.won>0);
  assert.equal(change.at,85);
  const run=open.rows.find(t=>t.code===change.code);
  assert.deepEqual(run.proof.reached,[26,38,61,80,101,120]);
  assert.equal(run.proof.state,'WIN');
  assert.equal(run.proof.count,120);
  const choice=run.decisions[84].before.candidate.proof;
  assert.equal(choice.steps,17);
  assert.equal(choice.meter.rivals,3);
  assert.equal(choice.meter.plausible,2);
  assert.equal(run.decisions.filter(t=>t.replyA?.outcome?.confirmed).length,6);
});

test('Projected starts preserve the same roster and distinguish improved variants from independent games',async()=>{
  const {compareVision}=await import('../../scripts/unified/contact-views.mjs');
  const {records,result}=read('docs/unified/evidence/U622c-projections.json.gz');
  assert.deepEqual(compareVision(records),result);
  assert.deepEqual(result.all,{n:180,first:75,last:89,gained:14,lost:0,original:3,
    complete:8,acquired:5,dropped:0,replayed:15780,changed:17});
  assert.equal(new Set(records.filter(t=>t.after.won>t.before.won).map(t=>t.code)).size,1);
  for(const t of records)assert.equal(t.before.opening,t.after.opening);
  const duplicate=records.slice();duplicate[0]=duplicate[1];
  assert.throws(()=>compareVision(duplicate));
});
