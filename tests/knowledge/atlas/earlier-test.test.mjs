import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {analogy,assessTiming,seekEarlier} from '../../../src/gsa/knowledge/atlas/earlier-test.mjs';

const book=compileAtlas();
const donor=()=>({translation:true,from:[1,0],to:[2,0],axial:true});
const claimant=()=>({translation:true,from:[-1,0],to:[0,0],axial:true});
const actors=rows=>({candidates:rows.map(()=>[{},donor(),claimant()]),
  get live(){return rows.map((r,i)=>r.map(t=>this.candidates[i][t]))}});
const request=(rows,q=account(book),tests=40,limit=32)=>{
  const m=actors(rows);
  const rules=m.live.map(r=>r[0]);
  const prior=JSON.stringify(m);
  const answer=analogy(m,rules,q,{tests},limit);
  assert.equal(JSON.stringify(m),prior);
  return answer?.record;
};
test('Transfer a compatible supported operation under a local renaming, retaining the other hypotheses',()=>{
  const cases=[[[1],[2,1]],[[2,1],[1]],[[1],[2],[1],[2,1,0]]];
  for(const rows of cases){
    const record=request(rows);
    assert.equal(record.role,rows.findIndex(t=>t.length>1));
    assert.equal(record.proposed[record.role],1);
    assert.equal(record.existing[record.role],2);
    assert.deepEqual(record,request(rows,directAccount({limit:32})));
    assert.equal(request(rows,account(book,{withdraw:['reasoning.induction.mode']})),undefined);
    assert.equal(request(rows,account(book),1),undefined);
    assert.equal(request(rows,account(book),60,1),undefined);
  }
  // No local source, no compatible role, tied sources, already used,
  // or two distinct uncertain recipients.
  for(const rows of [[[2,1],[2,1]],[[1],[0,2]],[[1],[2],[0,1,2]],[[1],[1,2]],[[1],[0,1],[2,1]]])
    assert.equal(request(rows),undefined);
});

const a=(at,p=0,r=1)=>({at,underPlan:p,underRival:r});
test('An embedded measurement pays only if it separates the disputed effect early enough',()=>{
  for(let d=2;d<=8;d++)for(let j=1;j<=9;j++){
    const client=account(book);
    const t=assessTiming(client,a(d),a(j));
    assert.equal(t.status,j<d?'measure':'unavailable');
    assert.deepEqual(t,assessTiming(directAccount({limit:32}),a(d),a(j)));
    assert.equal(assessTiming(account(book),a(d),a(j),{untimed:true}).status,'embedded');
    assert.equal(assessTiming(account(book),a(d),a(j,1,1)).status,'unavailable');
    assert.equal(assessTiming(account(book),a(d),{...a(j),risk:'drop'}),undefined);
    assert.equal(assessTiming(account(book,{withdraw:['mobilization.attention.coverage']}),a(d),a(j)).status,'unavailable');
  }
  assert.equal(assessTiming(account(book),a(1),a(1)),undefined);
});
test('A settled commitment or a spent budget cannot start a second search',()=>{
  const m=actors([[1],[2,1]]),q=account(book);
  const plan={intent:'complete',path:[1,3],foreseen:[{},{}],assumptions:[1,2]};
  const budget={walks:1,edges:9,search:7,tests:24};
  const refused=(p,b)=>assert.equal(seekEarlier(m,p,q,b,32,{},()=>assert.fail('unfunded trial')),undefined);
  for(const k of Object.keys(budget))refused(plan,{...budget,[k]:0});
  refused(plan,{...budget,walks:2});
  refused({...plan,intent:'test'},budget);
  refused({...plan,assumptions:[2,1]},budget);
  assert.throws(()=>createLearner({untimed:true}));
  assert.throws(()=>createLearner({seekEarlier:true,untimed:true,sameLawFirst:true}));
});
