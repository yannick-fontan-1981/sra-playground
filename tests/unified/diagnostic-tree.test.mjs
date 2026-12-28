import assert from 'node:assert/strict';
import test from 'node:test';
import {decisionTree} from '../../src/gsa/factors/diagnostic-tree.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {opening,bind} from '../../scripts/unified/widening-informative.mjs';
import {treeFromOpening,execute} from '../../scripts/unified/widening-law-tree.mjs';

test('each follow-up depends on the observation and no diagnosis is forced',()=>{
  const probes=[{cost:1,answers:[0,0,2,2]},{cost:2,answers:[0,1,0,0]},
    {cost:3,answers:[0,0,1,0]},{cost:8,answers:[0,1,2,3]}];
  const {tree}=decisionTree(4,probes);
  assert.equal(tree.i,0);
  assert.equal(tree.worst,4);
  assert.deepEqual(tree.branches.map(t=>t.then.i),[1,2]);
  assert.equal(decisionTree(4,probes,{limit:1}).cut,true);
  assert.deepEqual(decisionTree(2,[{cost:1,answers:[null,1]}]).tree.ids,[0,1]);
  assert.equal(decisionTree(2,[{cost:2,answers:[false,false]}]).tree.i,undefined);
  assert.throws(()=>decisionTree(2,[{cost:0,answers:[1,0]}]));
});

test('the frozen tree and its costs follow solely from the initial probes',async()=>{
  const {block,mentor}=opening(),data=bind(block);
  const declared=read(evidence+'U255a-inquiry.json.gz');
  assert.deepEqual(treeFromOpening(data),declared);
  const {laws,tests,initial,result}=declared.plan;
  assert.equal(initial,96);assert.equal(laws.length,16);assert.equal(tests.length,7);
  const leaves=[];
  function visit(tree){
    if(!tree.branches){leaves.push(tree.ids.length);return}
    const probe=tests[tree.i];
    assert.equal(tree.worst,probe.cost+Math.max(...tree.branches.map(u=>u.then.worst)));
    for(const {answer,then} of tree.branches){
      assert.deepEqual(then.ids,tree.ids.filter(i=>probe.answers[i]===answer));
      visit(then);
    }
  }
  visit(result.tree);
  assert.deepEqual(leaves.sort(),[1,1,1,1,1,1,1,1,8]);
  assert.equal(result.tree.worst,112);
  const answers=read(evidence+'U255b-inquiry.json.gz');
  assert.deepEqual(await execute(data,mentor,block.signature,declared,answers.runs),answers);
  const {path,surviving}=answers.report;
  assert.deepEqual(path.map(t=>t.remaining),[4,1]);
  assert.equal(surviving.length,1);
  const [first,second]=path.map(t=>tests[t.i]);
  assert(first.sponsors.every(i=>laws[i].law!==surviving[0].law));
  assert.deepEqual(first.pair[0].input,second.pair[0].input);
  assert.equal(path.reduce((n,t)=>n+t.costs.undo,0),112);
  assert(path.every(t=>t.costs.undo===t.costs.attempted&&t.costs.rebuild===0));
});
