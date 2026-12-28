import test from 'node:test';
import assert from 'node:assert/strict';
import {separate,bindingPlan,checkBinding,publicPattern,match} from '../../src/gsa/factors/bindings.mjs';
import {viableBranches} from '../../src/gsa/factors/glyph-experiments.mjs';

test('unknown mark meanings invalidate a seemingly perfect separation',()=>{
  const domain=[[1,1,2],[2,2,2],[2,2,3],[3,3,3]];
  const old=separate(domain);
  assert.equal(old.largest,1);
  assert.deepEqual(old.query,domain[0]);
  const feedback={evidence:[7,7,7],absent:9};
  // These are two logical outcomes but no visible distinction is
  // available between them without a key to the new marks.
  const replies=domain.map(t=>match(t,old.query));
  assert.notDeepEqual(replies[1],replies[2]);
  assert.deepEqual(publicPattern(replies[1],0),publicPattern(replies[2],0));
  assert.equal(bindingPlan(domain,old.query,feedback,7).status,'unknown');
  const result=bindingPlan(domain,old.query,feedback,8);
  assert(result.changed);assert.deepEqual(result.plan.action,[2,2,2]);
  assert.equal(result.plan.worst,8);
  for(const target of domain)for(const palette of [[9,3,5],[6,7,2]]){
    const code=match(target,result.plan.action).map(t=>palette[t]);
    if(target===result.plan.action)continue;
    const branch=checkBinding(result,{evidence:code,absent:palette[0]});
    assert(branch.supported);assert.deepEqual(branch.continuation,target);
  }
  assert(!checkBinding(result,{evidence:[1,null,2],absent:0}).supported);
  assert.equal(bindingPlan(domain,old.query,{...feedback,evidence:[null,null,null]},8).status,'unknown');
  assert.equal(bindingPlan(domain,old.query,feedback,8,{limit:1}).status,'limit');
});
test('every successful binding strategy respects the input and commit cost even with repeated symbols',()=>{
  const pool=[[1,2],[2,1],[1,1],[2,2],[1,3],[3,2]];
  let tested=0,covered=0;
  for(let set=1;set<64;set++)for(const mask of [[2,1],[null,1],[2,null],[null,null]]){
    const domain=pool.filter((_,i)=>set&(1<<i));
    if(domain.length<2)continue;
    const r=bindingPlan(domain,separate(domain).query,{absent:5,evidence:mask},9);
    tested++;
    if(!r.plan)continue;
    covered++;
    for(const target of domain){
      let p=r.plan,spent=0;
      for(;;){
        spent+=p.action.length+1;
        assert(spent<=9);
        if(p.action.every((v,i)=>v===target[i]))break;
        const reading=publicPattern(match(target,p.action),0,r.mask);
        p=p.branches.find(b=>!b.credit&&b.reading.join()===reading.join())?.next;
        assert(p);
      }
    }
  }
  assert.equal(tested,228);assert(covered>0&&covered<tested);
});

const scenario=sign=>({
  state:{limits:[[0,4]],values:[2],rate:[0]},
  sequence:[
    [{i:0,rate:[sign],impulse:[-sign]},{i:1,rate:[sign]}],
    [{i:0,impulse:[-3]},{i:1,impulse:[3]}]
  ]
});
test('hidden rates cannot disambiguate a hidden intervention, visible quantities can',()=>{
  const models=[scenario(1),scenario(-1)];
  const bad=viableBranches(models,[0],[2,2],2);
  assert.equal(bad.status,'infeasible');
  const good=viableBranches(models,[0,1],[2,2],2);
  assert.equal(good.status,'certified');assert.equal(good.plan.action,1);
  assert.equal(good.plan.worst,2);
  assert.deepEqual(good.plan.branches.map(t=>[t.reading[0],t.next.action]),[[3,0],[1,1]]);
  assert.equal(viableBranches(models,[0,1],[2,2],1).status,'infeasible');
  const incomplete=scenario(-1);
  incomplete.sequence[1].pop();
  assert.equal(viableBranches([scenario(1),incomplete],[1],[2,2],2).status,'unknown');
  assert.equal(viableBranches(models,[0,1],[2,2],2,{limit:2}).status,'limit');
});

import {read,evidence} from '../../scripts/unified/harness.mjs';
import {series,evaluate} from '../../scripts/unified/success-paired.mjs';

test('the paired pilot retains public trajectories and never mistakes a sample subset for a sufficient plan',()=>{
  const tag='U217e',result=read(evidence+tag+'-paired.json');
  assert.deepEqual(evaluate(read(evidence+tag+'-paired.json.gz'),result.policies,series[tag][2]),result);
  assert.equal(result.finishes,12);assert.equal(result.different,0);
  for(const {active,prior}of result.results){
    assert(!prior.contingent);
    assert(active.contingent.length>0&&active.contingent.every(t=>!t.change));
    if(active.contingent[0].law==='viability'){
      const [{subset,alternatives,status}]=active.contingent;
      assert.deepEqual([subset,alternatives,status],[3,18,'infeasible']);
    }else{
      assert.deepEqual(active.replies,[true,true,true]);
      assert.equal(active.contingent.filter(t=>t.status==='certified').length,4);
    }
  }
});
