import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mechanisms,response,cells,trialSequence,nextControl} from '../../src/gsa/factors/variation-programs.mjs';
import {archivedSubjects,patterns,criteria,criterion,subjects,methodTest,lawTest,detail,examineBook} from '../../scripts/unified/variation-book.mjs';

test('all coupled binary laws have two effective factors and distinct signed interactions',()=>{
  const codes=Object.keys(mechanisms);
  assert.equal(codes.length,10);
  for(const bits of codes){
    const test=lawTest(bits);
    assert.equal(test.values.join(''),bits);
    assert(test.effects.every(r=>r.length));
    assert([1,-1,2,-2].includes(test.interaction));
    assert.deepEqual(test.record.map(t=>t.before),[16,8,4,2]);
    assert(test.remaining.every(t=>t.length===2&&t.includes(bits)));
  }
  assert.equal(response('1011',undefined,1),undefined);
  assert.throws(()=>response('1111',0,1));
});
test('recover even simple rivals without the answer, treat blocked or absent readings as unknown',()=>{
  for(let n=0;n<16;n++){
    const bits=n.toString(2).padStart(4,'0'),read=i=>Number(bits[i]);
    const a=trialSequence(read,{order:[3,1,2,0]});
    assert.equal(a.identified,bits);
    assert.equal(trialSequence(i=>i===1?undefined:read(i)).possible.length,2);
    assert.equal(trialSequence(read,{prices:[2,Infinity,1,2]}).identified,null);
    assert.equal(trialSequence(read,{prices:[3,2,5,4],remaining:14,reserve:1}).identified,null);
  }
  const conflict=nextControl([{input:0,observed:0},{input:0,observed:1}]);
  assert(conflict.conflict&&!conflict.next);assert.equal(conflict.identified,null);
  assert.throws(()=>nextControl([{input:4,observed:1}]));
});
test('individual model and principle cards keep one idea and four separate counterfactual controls',()=>{
  const book=subjects(),ideas=patterns();
  const archive=archivedSubjects(book.slice(0,214).map(x=>x.id));
  assert.equal(archive.length*2,428);
  assert.equal(book.length*2,452);
  assert.throws(()=>archivedSubjects([book[1].id,book[0].id]));
  for(const r of book)methodTest(r);
  for(const v of ideas){
    assert.equal(cells.map(([a,b])=>response(v.bits,a,b)).join(''),v.bits);
  }
  const changes=ideas.filter(t=>t.key==='temporality');
  assert.equal(changes.length,100);
  const m=detail(book[15],changes[0],'M'),p=detail(book[15],changes[0],'P');
  assert.notEqual(m.id,p.id);assert.notEqual(m.premise,p.premise);assert.notEqual(m.claim,p.claim);
  assert.equal(m.id,'W016.M.Q09.001');assert.equal(m.observedInPlay,null);
  assert.equal(new Set([...m.tests,...p.tests].map(t=>t.id)).size,8);
  assert.deepEqual(m.tests.map(t=>t.expectedCriterion),[true,false,true,true]);
  assert.deepEqual(m.tests.map(t=>t.projectedIfLinked===book[15].context.hit),[true,false,true,true]);
  assert(m.tests.every(t=>t.expectedCriterion!==t.wouldRefute));
  assert.equal(m.linkStatus,'unverified');
  assert.deepEqual(p.tests.map(t=>t.after),[8,4,2,1]);
});
test('the initial denominator is explicitly frozen and excludes extensions',()=>{
  const snapshot=examineBook(['temporality']);
  assert.equal(snapshot.initial.applications,41400);
  const prior=examineBook(['temporality'],subjects().slice(0,214));
  assert.equal(prior.total.applications,42800);
  assert.equal(prior.total.conditions,171200);
  assert.equal(snapshot.total.applications,45200);
  assert.equal(snapshot.total.conditions,180800);
  assert(snapshot.matrix.every(t=>t.ideasPerSide===100&&t.conditionsPerSide===400));
});

test('each proposal has a bound independent readout distinct from the game outcome',()=>{
  const ideas=patterns(),map=criteria(ideas);
  assert.equal(Object.keys(map).length,1400);
  assert.equal(new Set(Object.values(map)).size,1400);
  const local=ideas.find(t=>t.id==='Q05.048');
  assert.match(criterion(local),/éventuel acquis/);
  assert.throws(()=>criterion({...local,model:local.model+'!'}),/stale/);
  const result=detail(subjects()[72],local,'P');
  assert.equal(result.criterion,criterion(local));
  assert.equal(result.tests[0].expectedCriterion,true);
  assert.equal(result.tests[3].expectedCriterion,false);
  assert(result.tests.every(t=>!('prediction'in t)));
});
