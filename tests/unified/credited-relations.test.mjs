import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations,readContributions,representatives} from '../../src/gsa/factors/credited-relations.mjs';
import {choose,review,rank} from '../../scripts/unified/independent-menu.mjs';
import {predict,assess,prompt} from '../../scripts/unified/anticipate-preparations.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
const a={d:4},b={d:1},click={d:6,p:[6,3]};
function fixture(x,ink=1){
  const grid=Array.from({length:7},()=>Array(9).fill(0));
  grid[3][x]=ink;grid[3][6]=3;
  return scan(grid);
}
test('local evidence follows the observed participant and preserves untried alternatives',()=>{
  const q=new CreditedRelations();
  const first=fixture(3),current=fixture(4),next=fixture(5);
  assert.equal(q.episodes.length,0);
  q.advance(first,a,current,false);
  q.advance(current,a,next,false);
  const arrives=q.read(next)(a),away=q.read(next)(b);
  assert(arrives.role.includes('counterpart'));
  assert(arrives.delta.includes('became/counterpart'));
  assert(!away.role.includes('counterpart'));
  assert.equal(q.scores(arrives).combined,0);
  q.advance(next,a,undefined,true);
  assert.equal(q.episodes.length,1);
  assert(!q.prior&&!q.motion);
  assert(q.scores(arrives).combined>q.scores(away).combined);
  assert.equal(q.episodes[0].other.length,2);
  q.restart();
  assert.equal(q.episodes.length,1);
  assert.equal(new CreditedRelations().scores(arrives).combined,0);
});
test('the four proposals are functions of the two intermediate images, without outcome or action index',()=>{
  const before=fixture(1),next=fixture(2),other=fixture(3);
  const m=new CreditedRelations();
  m.advance(before,a,next,false);m.advance(next,a,undefined,true);
  const q={contexts:[{b:a,next},{b, next:other}],actions:[a,click]};
  const f=predict(m,before,q);
  assert.deepEqual(predict(m,before,{...q,actions:q.actions.toReversed()}),[f[1],f[0],f[3],f[2]]);
  assert.deepEqual(predict(m,before,{...q,contexts:q.contexts.toReversed()}),[f[2],f[3],f[0],f[1]]);
  assert.equal(assess(f,[1,0,0,0]).uniform.expected,.25);
  assert.throws(()=>assess(f.map(()=>({scores:{}})),[1,0,0,0]));
  const observation={cmd:{action:1},effect:{frame:'000000010',w:3}};
  const later={cmd:{action:2},get effect(){throw Error('future')}};
  const shell=prompt({b:observation,c:observation,a:later,bd:later});
  assert.deepEqual(shell.actions,[{d:2},{d:2}]);
});
test('the candidate repertoire uses only public commands and averages ties without a position advantage',()=>{
  const t=fixture(4),m=new CreditedRelations();
  const all=representatives(t,[1,3,6,7]);
  assert.deepEqual(all.map(c=>c.d),[1,3,6,6]);
  assert.equal(choose(t,[1,3,6,7],m).best,undefined);
  assert.deepEqual(rank([{a:3},{a:3},{a:2}],0,'a'),{one:.5,four:1,eight:1});
  assert.deepEqual(rank([], -1,'a'),{one:0,four:0,eight:0});
  const role=readContributions(t)(click);
  assert.equal(role.delta.length,0);assert.equal(role.relation.length,0);
});
test('cold records have no local advantage, and the independent test includes all 400 credits',()=>{
  const a=read(evidence+'U445b-predictions.json.gz'),b=read(evidence+'U445c-menu.json.gz');
  assert.equal(digest(a.records),a.summary.proof);
  for(const t of a.records.filter(t=>!t.lessons))assert.equal(t.scores.combined.expected,t.scores.uniform.expected);
  assert.deepEqual(review(b.records),b.summary);
  const g=b.summary.groups;
  assert.equal(g.terminal.size,400);
  assert.equal(g.repeated.size+g.unseen.size,400);
  assert.deepEqual(g.unseen.expected.uniform,g.unseen.expected.combined);
});
