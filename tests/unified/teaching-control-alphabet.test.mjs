import test from 'node:test';
import assert from 'node:assert/strict';
import {ControlAlphabet,Meanings,changes,properties} from '../../src/gsa/factors/control-alphabet.mjs';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {encode} from '../../src/gsa/factors/induction.mjs';
import {dictionaries} from '../../src/gsa/factors/permutation.mjs';

const leaf=belief=>({belief,no:6,yes:8});
const lesson={trust:leaf(.9)};
const sight=(x=5,y=5,c=7)=>scan(Array.from({length:11},(_,v)=>
  Array.from({length:11},(_,u)=>u===x&&v===y?c:0)));
const seen=heading=>changes(sight(),sight(5+unit[heading][0],5+unit[heading][1]));
test('disappearance, diagonals, and lack of movement do not name a direction',()=>{
  assert.deepEqual(changes(sight(),sight()),[]);
  assert.deepEqual(changes(sight(),sight(4,6)),[]);
  assert.deepEqual(changes(sight(),sight(5,5,2)),[]);
  for(let d=1;d<=4;d++)assert.equal(seen(d)[0].heading,d);
});
test('one repeated response to many names cannot teach a direction',()=>{
  const m=new Meanings(lesson,'contrast');
  for(const d of [1,2,3,4])for(let i=0;i<d*4;i++)m.note(d,seen(1));
  assert.equal(m.advise(1).key,undefined);
  assert.equal(m.advise(1).contrasts,1);
  const s=new ControlAlphabet();
  s.note(1,Array(100).fill({heading:2,mask:17}));
  assert.deepEqual(s.count,[1,0,0,0]);
  assert.deepEqual(s.mass[0],[0,4,0,0]);
});
test('all 24 keyboards, including unrelated opposing controls and inference by elimination',()=>{
  const {answers}=dictionaries(Array.from({length:4},()=>[1,1,1,1]));
  assert.equal(answers.length,24);
  for(const p of answers){
    const m=new Meanings(lesson,'contrast');
    for(const d of [3,2,1])for(let i=0;i<3;i++)m.note(p[d-1]+1,seen(d));
    assert.equal(m.advise(4).local.seen,0);
    for(const d of [1,2,3,4])assert.equal(m.advise(d).key,p[d-1]+1);
    assert.equal(m.advise(5),undefined);
  }
});
test('two reasoners may disagree and an accepted interpretation remains reversible',()=>{
  const m=new Meanings({trust:{...leaf(.5),test:'single',then:leaf(.9),else:leaf(.1)}},'contrast');
  const single=encode({single:true},properties);
  for(let i=0;i<4;i++)for(const d of [1,2,3])m.note(d,[{heading:d,mask:single}]);
  assert.equal(m.advise(1).key,1);
  for(let i=0;i<9;i++)for(const d of [1,2])m.note(d,[{heading:3-d,mask:0}]);
  assert.equal(m.advise(1).key,undefined);
  for(let i=0;i<9;i++)for(const d of [1,2])m.note(d,[{heading:3-d,mask:single}]);
  assert.equal(m.advise(1).key,2);
});
test('a translation cannot create an unavailable action, leak into a click, or survive a fresh agent',()=>{
  const create=()=>agent({...configuration('factoredlocal'),meanings:true},[{meanings:lesson}]);
  const p=create(),b={o:{available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4']}};
  for(const d of [1,2])for(let i=0;i<5;i++)p.meanings.note(3-d,seen(d));
  let desired=1;
  p.choose=()=>{p.pending={c:{d:desired}};return {action:{action_ref:'ACTION'+desired},modeling:{question:{}}}};
  assert.equal(p.translate(b).action.action_ref,'ACTION2');
  p.boundary();
  assert.equal(p.translate(b).action.action_ref,'ACTION2');
  b.o.available_action_refs.splice(1,1);
  assert.equal(p.translate(b).action.action_ref,'ACTION1');
  b.o.available_action_refs.push('ACTION2','ACTION6');
  desired=6;
  assert.equal(p.translate(b).action.action_ref,'ACTION6');
  assert.equal(create().meanings.advise(1).key,undefined);
  assert.throws(()=>new Meanings({trust:{...lesson.trust,game:'forbidden'}},'contrast'));
});

test('silence cannot veto a consistent experiment or create a second independent vote',()=>{
  const tree={trust:{...leaf(.5),test:'single',then:leaf(.9),else:leaf(.1)}};
  const m=new Meanings(tree,'contrast',{partial:true}),legacy=new Meanings(tree,'contrast');
  const single=encode({single:true},properties);
  for(let i=0;i<3;i++)for(const d of [1,2,3])for(const a of [legacy,m])a.note(d,[{heading:d+1,mask:0}]);
  assert.equal(m.opinions().length,1);
  assert.equal(m.advise(1).key,4);
  assert.equal(m.advise(1).basis,'local');
  assert.equal(legacy.advise(1).key,undefined);
  for(let j=0;j<2;j++)m.note(1,[{heading:2,mask:single}]);
  const prior=m.advise(1);
  assert.equal(prior.basis,'partial');
  assert.deepEqual(prior.filled,[2,3]);
  assert.deepEqual(m.bridge.count,[2,3,3,0]);
  for(let j=0;j<2;j++)m.note(2,[{heading:3,mask:single}]);
  assert.deepEqual(prior.filled,[2,3]);
  assert.deepEqual(m.advise(1).filled,[3]);
  for(let j=0;j<3;j++)m.note(3,[{heading:4,mask:single}]);
  assert.equal(m.advise(1).filled,undefined);
  for(let j=0;j<12;j++)for(let d of [1,2])m.note(d,[{heading:4-d,mask:0}]);
  assert.equal(m.advise(2).key,undefined);
  assert.equal(m.advise(2).local.key,2);
  assert.equal(m.advise(2).trained.key,1);
});
