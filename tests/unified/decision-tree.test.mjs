import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inquiry} from '../../src/gsa/factors/decision-tree.mjs';
import {Depth,account,afterVerdict,declarations} from '../../src/gsa/factors/observation-cost.mjs';
import {investigations} from '../../scripts/unified/transfer-investigations.mjs';
import {survey} from '../../src/gsa/factors/glyph-sight.mjs';

test('choosing a safe action can require less information than naming the hidden state',()=>{
  const tests=[[[0],[0],[1],[1]]];
  assert.equal(inquiry({allow:[[0],[1],[2],[3]],tests}).possible,false);
  const result=inquiry({allow:[[0,2],[2],[3],[3,1]],tests});
  assert.equal(result.policy.price,2);
  assert.deepEqual(result.policy.replies.map(t=>t.policy.action),[2,3]);
  const direct=inquiry({allow:[[0,1],[1],[1],[1,2]],tests});
  assert.equal(direct.policy.action,1);
  const costly=inquiry({allow:[[0,2],[0,2],[0,1],[0,1]],tests,commit:(_,a)=>a?1:4});
  assert.equal(costly.policy.price,2);
});
test('adversarial overlap and travel affect feasibility, no conclusion at the search limit',()=>{
  const problem={allow:[[0],[1],[2]],tests:[[[0,1],[1],[2]],[[1],[2],[1,2]]]};
  const t=inquiry(problem);
  assert.equal(t.policy.price,3);
  const now=inquiry({...problem,travel:(a,b)=>a<0?1:5,priceLimit:4});
  assert(now.possible&&!now.within);
  assert.equal(now.policy.price,7);
  assert.equal(inquiry(problem,{limit:1}).incomplete,'states');
  assert.equal(inquiry(problem,{branches:0}).incomplete,'branches');
  const no=inquiry({...problem,tests:[[[1],[1,2],[2]]]});
  assert.equal(no.possible,false);
  assert.throws(()=>inquiry({...problem,travel:()=>-1}));
});
test('a test can be chosen for how much its conditional sequel costs',()=>{
  const poses=[{id:7},{id:1},{id:4}];
  const menu=[{n:1,d:3,replies:[[1],[1],[2]]},{n:2,d:4,replies:[[1],[2],[3]]}];
  const answer=survey(poses,menu,2);
  assert.equal(answer.d,4);assert.equal(answer.cost,2);
  assert.equal(survey(poses,menu,1).within,false);
});
test('returning to the same view retains justified exclusions, not an extra independent vote',()=>{
  const proof=account([0,1,2],[{scene:'a',allow:[0,1,2]},{scene:'b',allow:[0,2]},
    {scene:'a',allow:[0,1,2]},{scene:'c',allow:[0]},{scene:'a',allow:[0,1,2]}]);
  assert.deepEqual(proof.final,[0]);
  assert.equal(proof.tests[1].then,1);assert.equal(proof.tests[1].now,0);
  assert.equal(proof.cycles.length,2);
  assert.deepEqual(proof.cycles.map(c=>c.excluded),[1,1]);
  assert(account([0],[{allow:[1]}]).contradiction);
});
test('an inconsistent order cannot erase a hypothesis through a putative lower layer',()=>{
  const d=new Depth();
  const before=(x,y)=>[[x,x,y,y]],after=(x,y)=>[[x,y,x,y]];
  d.learn(before(1,2),after(1,2),1,[1,2]);
  d.learn(before(2,3),after(2,3),2,[2,3]);
  assert.deepEqual([...d.hidden(1)],[2,3]);
  assert.deepEqual(d.normalize({ink:1,ground:0,board:[[1,2,3,4]]}).board,[[1,0,0,4]]);
  d.learn(before(3,1),after(3,1),3,[1,3]);
  assert(d.conflict);assert.equal(d.hidden(1).size,0);
  const t=new Depth();
  t.learn([[1,2,2]],[[1,1,2]],1,[1,2]);
  assert.equal(t.hidden(1).size,0);
});
test('a collective rejection cannot localize one bad entry',()=>{
  const d=[[0,1],[0,1]];
  const a=afterVerdict(d,[[0,1]]);
  assert.deepEqual(a.allowed,d);assert.equal(a.survivors,3);
  assert.deepEqual(afterVerdict(d,[[0,1],[0,0]]).allowed,[[1],[0,1]]);
  assert.equal(afterVerdict(d,[],{limit:2}).incomplete,'limit');
  const entry={domain:[1],initial:[0,1],options:[0,1],visible:[0,1],samples:2};
  const r=declarations([entry,entry]);assert(r.ready);
  assert.deepEqual(r.controls[1].outcomes[0].disputed,[1,0]);
  assert.deepEqual(r.controls[1].outcomes[0].corrected,r.answers);
  assert(!declarations([entry,{...entry,domain:[0,1]}]).ready);
});
test('independent small instances including unanswerable cases',()=>{
  const result=investigations(16,75299102);
  assert.equal(result.groups.length,12);
  assert(result.groups.every(t=>t.lost===0));
});
