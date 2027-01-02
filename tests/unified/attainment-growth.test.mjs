import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/attainment-growth.mjs';

const dir='docs/unified/evidence/U900b-';
const {comparison,links,extra,inverse}=read(asset);
const matrix=read(dir+'levels.json.gz');
const s=read(dir+'cases.json.gz').report.combined;
const {evidence,effects:{SS18:home,SS08:away,SS10:other}}=s;
test('new procedure, open frontiers and ablations are each recorded once',()=>{
  assert.equal(comparison.same,38);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,230);
  assert.equal(comparison.totals.steps,5564);
  assert.equal(extra.declarations.length,50);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,2);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,13);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(s.interaction.SS18,{neither:0,only:1,previous:0,combined:1,levels:0});
  assert.deepEqual(comparison.added.map(t=>t.label),['attainment/restorable']);
});
test('a ranking is separate from a contributed action or an independently caused credit',()=>{
  const rows=matrix.table.filter(t=>t.teaching==='search-guidance');
  assert.deepEqual(rows.map(t=>[t.code,t.level,t.attribution]),[['SS08',4,'open'],['SS18',1,'first-addition']]);
  assert(rows.every(t=>!t.trained.used&&t.trained.ranking.length===2));
  assert.equal(matrix.teaching['explicit-use'],116);
  assert.equal(comparison.addressed.filter(t=>t.invited).length,11);
  assert.deepEqual(comparison.addressed.filter(q=>q.called).map(t=>[t.code,t.called,t.scores,t.issued]),
    [['SS08',2,19082,1],['SS18',2,2013,2]]);
});
test('the shared effect precedes both continuations and survives one revision',()=>{
  assert.deepEqual(evidence.credits,[57]);
  assert.deepEqual(evidence.path.map(t=>[t.at,t.held]),[[21,1],[33,2]]);
  const [a,b]=evidence.calls;
  assert.deepEqual(a.witnesses.map(t=>t.at),[4]);
  assert.deepEqual(b.witnesses.map(t=>t.at),[5,4]);
  assert.deepEqual([a.at,a.expanded,a.transitions,a.total],[5,242,1601,13507]);
  assert.deepEqual([b.at,b.expanded,b.transitions,b.total],[17,434,2985,19965]);
  assert.equal(home.nomemory.first,17);
  assert.equal(home.nomemory.won,0);
  assert.equal(home.creditless.first,5);
  assert.deepEqual(home.creditless.calls[0].selected,a.selected);
  assert.equal(home.creditless.calls[0].applied,false);
  assert.equal(home.withheld.calls[0].applied,false);
  assert(home.combined.edges>home.direct.edges);
  assert.equal(home.combined.confirmed.length,63);
  assert.deepEqual(home.combined.unmeasured,[57]);
  assert.equal(home.combined.n,64);
});
test('the adverse effects of relaxing a premise remain visible',()=>{
  assert.equal(away.previous.n-away.combined.n,2);
  assert.equal(away.previous.won,away.combined.won);
  assert.equal(away.every.won-away.previous.won,-2);
  assert.equal(other.every.won-other.previous.won,-1);
  assert.equal(other.combined.calls.length,0);
  assert(away.combined.calls.every(t=>t.witnesses.every(p=>p.follows)));
  assert(home.combined.calls.every(t=>t.witnesses.every(p=>!p.follows)));
});
