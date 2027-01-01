import assert from 'node:assert/strict';
import test from 'node:test';
import {formGroups,bind} from '../../src/gsa/knowledge/common/witnesses.mjs';
import {interpretation,retain,retrieve} from '../../src/gsa/knowledge/common/conventions.mjs';
import {anticipate,receive,finish,candidate} from '../../src/gsa/knowledge/common/conditional-field.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {observer} from '../../scripts/unified/correspondence-observer.mjs';

const cost=options=>measure(initialEffort(),options);
function sample(a=8,b=9){
  const rows=Array.from({length:16},(_,at)=>({
    at,origin:at%4,features:[+(at>=8)],reference:a
  }));
  const values=rows.map(t=>t.at>0&&t.at<8?a:b);
  return {values,identity:['b'],domain:[a,b],alignments:[{relation:0,rows}]};
}
const read=(s,options={},account=cost(options))=>formGroups(s.alignments,s.values,s.domain,account,options);
const sealed={verified:4,misread:0,credit:true,closed:true};
test('a supported literal and a supported equality agree, then a change of reference separates them',()=>{
  const x=sample(),y=sample(4,7),model=interpretation(x,undefined,cost());
  assert.deepEqual(model.pending,[0]);
  assert.deepEqual(model.rules.map(t=>t.relative),[true,false]);
  const saved=retain(x,model,sealed);
  assert.deepEqual(Object.keys(saved),['identity','rules','evidence']);
  assert.deepEqual(saved.rules[0].pieces,[{value:0,answer:1},{value:1,answer:0}]);
  const r=retrieve(y,saved,cost());
  assert.equal(r.rules.length,1);
  assert.deepEqual(r.targets,y.values.map((v,i)=>[i?v:4]));
  assert.equal(retrieve(y,saved,cost(),{cold:true}).reason,'empty-history');
  assert.equal(retrieve({...y,identity:['changed']},saved,cost()).reason,'different-geometry');
  const single=retain(x,interpretation(x,undefined,cost(),{absolute:true}),sealed);
  assert.equal(retrieve(y,single,cost()).reason,'inapplicable-history');
  const conflicting=sample(9,8);
  assert.equal(retrieve(conflicting,saved,cost()).reason,'ambiguous-history');
});
test('the model can keep a set of alternatives and cannot satisfy two contradictory references at one site',()=>{
  const x=sample(),rule=read(x).rules[0],rows=x.alignments[0].rows;
  assert.deepEqual(bind(rows,rule,[8,9,1],16)[8],[9,1]);
  assert.equal(bind([...rows,{...rows[0],reference:9}],rule,[8,9],16),undefined);
  assert.equal(bind(rows.slice(0,2),rule,[8,9],16),undefined);
  assert.equal(bind([...rows,{...rows[0],features:[3]}],rule,[8,9],16),undefined);
});
test('repeated evidence from one origin and an inconclusive fit cannot arbitrate by iteration order',()=>{
  const x=sample();
  for(const r of x.alignments[0].rows)r.origin=r.features[0];
  assert.equal(read(x).reason,'no-transportable-relation');
  assert.equal(read(x,{pooled:true}).rules.length,2);
  const y=sample(),rows=structuredClone(y.alignments[0].rows);
  [rows[0].at,rows[8].at]=[8,0];
  y.alignments.push({relation:1,rows});
  assert.equal(read(y).reason,'ambiguous-target');
  y.alignments.reverse();
  assert.equal(read(y).reason,'ambiguous-target');
  y.values.fill(8);
  assert.equal(read(y).reason,'no-transportable-relation');
});
test('equal direct computation, absent mode, absent mark and low budgets are distinguished',()=>{
  const x=sample();
  assert.deepEqual(read(x),read(x,{direct:true}));
  assert.equal(read(x,{noToken:true}).reason,'no-transportable-relation');
  assert.equal(read(x,{withdraw:['reasoning.induction.mode']}).reason,'no-comparison');
  const low=measure({...initialEffort(),tests:1});
  assert.equal(read(x,{},low).reason,'grouping-limit');
  assert.equal(low.report().cuts,1);
  const dry=measure({...initialEffort(),investigations:0});
  assert.equal(interpretation(x,undefined,dry).reason,'no-further-measurement');
});
test('a local contradiction supersedes an obsolete inherited association',()=>{
  const x=sample(),saved=retain(x,interpretation(x,undefined,cost()),sealed,{reverseMeaning:true});
  const y=sample(3,4),r=interpretation(y,saved,cost());
  assert(r.revised&&r.fresh);
  assert.deepEqual(r.pending,[0]);
  assert.deepEqual(r.targets,read(y).targets);
  for(const h of [{credit:false},{verified:0},{closed:false}])
    assert.equal(retain(x,r,{...sealed,...h}),undefined);
  assert.equal(retain(x,r,sealed,{cold:true}),undefined);
});
const state=()=>({x:{places:[[1,0],[2,0]],anchors:[[0,0,4]],domain:[5,6],
  boxes:[[1,0,1,0],[2,0,2,0]],signals:[{shape:[[1,0]],linked:[1]},{shape:[],linked:[]}]},
  model:{targets:[[5],[6]]},values:[5,5],order:[1],options:{},checks:{verified:0,misread:0},seen:0,live:new Map()});
const shot={d:6,p:[1,0]};
test('a different effective action can refute the widest impact and narrow its law',()=>{
  const v=state(),m=cost();
  const first=anticipate(v,shot,m);
  assert.deepEqual(first.view.possible.map(t=>t.left),[1,2,0]);
  assert.equal(v.seen,0);
  const t=receive(v,[[4,5,6]],first,m);
  assert.equal(t.status,'contradicted');
  assert.deepEqual(t.extent,['remote']);
  assert.deepEqual(candidate(v,0),[{label:'remote',parts:[1]}]);
  assert.equal(v.checks.verified,1);
  assert.equal(anticipate(v,{d:1},m),undefined);
  assert.equal(anticipate(v,{d:6,p:[0,0]},m),undefined);
});
test('a lost witness or an unprojected change stops an account, credit supplies no missing reading',()=>{
  const v=state(),m=cost(),f=anticipate(v,shot,m);
  assert.equal(receive(v,[[3,5,6]],f,m).stop,'reference-changed');
  assert.equal(receive(v,[[4,5,7]],f,m).stop,'lost-anchor');
  assert.equal(receive(v,[[4,5,5]],f,m).stop,'unexplained-change');
  assert.equal(finish(v,f),undefined);
  assert.equal(v.seen,0);
});
test('a duplicated consultation is inert, a restoration does not ask again before its boundary',()=>{
  const a=observer();
  assert.throws(()=>a.commit({d:1}));
  const input={frame:[],menu:[1,2]};
  assert.deepEqual(a.consider(input),{reason:'no-address'});
  assert.deepEqual(a.consider(input),{reason:'no-address'});
  assert.throws(()=>a.interrupt());
  assert.equal(a.commit({d:1}),undefined);
  assert.throws(()=>a.commit({d:1}));
  const res=a.observe({credit:false,frame:[]});
  assert.deepEqual(res.cost.left,initialEffort());
  a.interrupt();
  assert.deepEqual(a.consider(input),{reason:'no-address'});
});
