import assert from 'node:assert/strict';
import {test} from 'node:test';
import {acceptToken} from '../../src/gsa/knowledge/common/role-token.mjs';
import {resolveMarks,creditEvidence,createAssociations} from '../../src/gsa/knowledge/common/role-evidence.mjs';
const motif=()=>({base:2,inks:[4,3],pattern:'3x3/0,1=1;1,1=2;2,1=1'});
const condition='arrival-anticipated-credit-observed';
const credit=()=>({condition,status:'associated',value:motif()});

test('only a canonical relative drawing can cross the boundary',()=>{
  const x=motif();
  const t=acceptToken(x);
  assert.deepEqual(t,motif());
  x.inks.reverse();
  assert.deepEqual(t,motif());
  for(const key of ['command','plan','rank','x','frame','game','goal','sequence','score'])
    assert.throws(()=>acceptToken({...motif(),[key]:2}));
  for(const p of ['','03x3/0,1=1;1,1=2','3x3/1,1=2','3x3/1,1=1;1,1=2',
    '3x3/3,1=1;1,2=2','3x3/1,1=1;1,2=3','3x3/1,1=1;1,0=2'])
    assert.throws(()=>acceptToken({...motif(),pattern:p}));
  for(const inks of [[4,4],[1],[2,3,4],[-1,0],[0,NaN]])assert.throws(()=>acceptToken({...motif(),inks}));
});
test('several frames agreeing on a shape give one sample, a conflict gives none',()=>{
  assert.equal(resolveMarks([motif(),motif()]).status,'associated');
  assert.equal(resolveMarks([undefined,{pattern:''}]).status,'no-figure');
  assert.equal(resolveMarks([motif(),{...motif(),base:4}]).status,'competing-figures');
  const a=createAssociations();
  a.learn(credit(),1);a.learn(credit(),1);assert.deepEqual(a.exportFacts(),[]);
  a.learn(credit(),2);assert.deepEqual(a.exportFacts(),[motif()]);
  const v=a.exportFacts();v[0].inks.reverse();
  assert.deepEqual(a.exportFacts(),[motif()]);
  const rival=credit();rival.value.inks.reverse();
  assert.throws(()=>a.learn(rival,2));
  a.learn(rival,3);
  assert.deepEqual(a.exportFacts(1),[]);assert.equal(a.claims()[0].status,'suspended');
  assert.throws(()=>a.learn({...credit(),condition:'reached'},4));
  assert.equal(createAssociations().claims().length,0);
});
test('no physical arrival inferred from a win and no sample charged to the next episode',()=>{
  const x={proof:{project:{steps:[{}]}},applied:{aligned:true,actual:{p:[0,0]},forecasts:[{change:'arrival',to:[0,0]}]},
    review:{credit:true,cost:{branches:32,left:{tests:100,edges:100}}}};
  assert.equal(creditEvidence([[0]],x).status,'capacity');
  x.review.cost.branches=1;x.review.cost.left.edges=0;
  assert.equal(creditEvidence([[0]],x).status,'capacity');
  x.applied.forecasts[0].to=[0,1];
  assert.equal(creditEvidence([[0]],x).status,'no-predicted-arrival');
  x.review.credit=false;
  assert.equal(creditEvidence([[0]],x).status,'no-completed-relation');
  x.review.credit=true;x.applied.aligned=false;
  assert.equal(creditEvidence([[0]],x).status,'no-completed-relation');
});
