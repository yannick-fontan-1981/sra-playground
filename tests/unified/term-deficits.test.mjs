import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {missingEvidence} from '../../src/gsa/knowledge/common/term-deficits.mjs';
import {allowance,projectTerms} from '../../src/gsa/knowledge/common/term-relations.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';
import {policies,examine,interaction} from '../../scripts/unified/deficit-revisit.mjs';
import {episode} from '../../scripts/unified/correspondence-episode.mjs';
import {bases} from '../../scripts/unified/correspondence-draw.mjs';
import {asset} from '../../scripts/unified/correspondence-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

function question(){
  const request={relation:{words:[0,1,1,2,0,2].map(kind=>({kind})),
    links:[[0,1],[2,3]],focus:{word:0}},
    law:{fixed:true,free:[4,5],missing:[0,1,2,3]}};
  const values=[[1],[2],[2],[4],[1],[5]];
  return {request,values,domains:values.map(word=>[{word,cost:0,path:[]}]),
    all:request.law.missing.map(word=>({word,affected:[0]})),unknown:[0,1,2,3],
    bill:allowance(measure(initialEffort())),excluded:new Set(),investigated:new Set(),options:{}};
}
test('the proposed substitution never certifies reachability or an unmeasured credit',()=>{
  const input=question(),memo={};
  const {request,values,domains,bill}=input,copy=structuredClone(domains);
  assert.equal(projectTerms(request,values,domains,bill).rows.length,0);
  const result=missingEvidence(input,memo);
  assert.deepEqual(result.question.sites,[3]);
  assert.deepEqual(result.question.support,[{site:3,source:5,start:0,target:[5]}]);
  assert.deepEqual(domains,copy);
  assert.equal(projectTerms(request,values,domains,bill).rows.length,0);
  assert(missingEvidence(input,memo).reused);
  input.unknown.pop();
  const reduced=missingEvidence(input,memo);
  assert(!reduced.reused&&!reduced.question);
});
test('a denial or new reachable value invalidates an apparent match at equal domain size',()=>{
  const a=question(),cache={};
  const target=a.values.slice();target[3]=[5];
  const expected=missingEvidence(a,cache);
  assert(expected.question);
  a.excluded.add(JSON.stringify(target));
  assert.equal(missingEvidence(a,cache).question,undefined);
  a.excluded.clear();
  assert(missingEvidence(a,cache).question);
  a.domains[3]=[{word:[5],cost:1}];
  assert(!missingEvidence(a,cache).reused);
});
test('a charge failure prevents both an assertion and a cached answer',()=>{
  const q=question(),cache={};
  q.bill=allowance(measure({...initialEffort(),edges:0}));
  assert.equal(missingEvidence(q,cache),undefined);
  assert(q.bill.used.cut);
  assert.deepEqual(cache,{});
});
test('the same first display can cause a directed measurement but cannot reveal a delay',()=>{
  const spec=bases(read(asset).plan.seed)[17].spec;
  const run=(policy,control)=>episode({...spec,control},'horizontal',createInquiry,policies[policy]);
  const active=run('model','lag'),off=run('passive','lag'),normal=run('model','inverse');
  assert.equal(active.initial,off.initial);
  assert.equal(active.initial,normal.initial);
  assert.equal(active.actions[0],normal.actions[0]);
  assert.notEqual(active.actions[0],off.actions[0]);
  assert.deepEqual(active.detail[0].hypothesis,off.detail[0].hypothesis);
  assert.equal(active.detail[0].hypothesis.question.sites.length,2);
  assert.equal(active.detail[0].possible.length,8);
  assert(active.credit&&!off.credit);
  assert(examine(active,policies.model.terms).reused>0);
  const again=run('rebuild','lag');
  assert.deepEqual(active.actions,again.actions);
  assert(examine(again,policies.rebuild.terms).reused===0);
  assert(active.spent.search<again.spent.search);
});
test('complementary and redundant contributions are evaluated on both views',()=>{
  const result=(...arms)=>Object.fromEntries(['model','timing','imagined','prior'].map(t=>[t,{credit:arms.includes(t)}]));
  const pair=[result('model'),result('model','timing')];
  const other=Array(2).fill(result('model','timing','imagined'));
  const totals=interaction([ {pair}, {pair:other} ]);
  assert.equal(totals.net,0);
  assert.equal(totals.exclusive,1);
});