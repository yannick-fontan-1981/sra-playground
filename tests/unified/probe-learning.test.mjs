import assert from 'node:assert/strict';
import test from 'node:test';
import { walk,outcome } from '../../scripts/unified/probe-learning.mjs';

function basis(at,x,claim='a',counts=[at-1,0]){
  return {at,frame:'public'+at,claim:'e',coherence:'C11',schema:{path:['expect','C11','alone','key','change'],
    coherence:'C11',indicator:'réponseLiée',families:['tool'],when:{probe:'répéter'}},
    track:'s/subject',law:[claim,1,'initial/'+claim],focused:true,
    counts,previous:true,facts:[{x}]};
}
const observation=(p,v)=>({basis:p,return:{match:v,proof:'f'+p.at}});
const cases={code:'sample',observations:[
  observation(basis(2,0),true),observation(basis(3,0,'b'),true),
  observation(basis(4,0,'a',[2,0]),true),observation(basis(5,1),false),
]};
const extra={at:3,front:2,value:false,proof:'branch',p:basis(3,1)};
test('a response from an alternative can only teach later trials',()=>{
  const withProbe=walk(cases,[extra]),control=walk(cases,[]);
  assert.deepEqual(withProbe.rows.slice(0,2),control.rows.slice(0,2));
  assert.equal(withProbe.trained[0].created,true);
  const [a,b]=withProbe.rows.slice(2);
  assert.deepEqual(a.last,[true,true,false,true]);
  assert.deepEqual(b.last,[true,true,true,false]);
  assert.equal(b.before,null);
  assert.equal(b.afterLesson,false);
  assert.equal(control.rows[3].afterLesson,null);
  assert.deepEqual(outcome([{...b,code:cases.code}],'last').joint,[ ['sample',5] ]);
});
test('unknown replies have no effect and an older result cannot overwrite newer direct evidence',()=>{
  assert.deepEqual(walk(cases,[{...extra,value:null}]),walk(cases,[]));
  const older=walk(cases,[{...extra,front:1}]);
  assert.deepEqual(older.rows[2].last,[true,true,true,true]);
  const repeat=structuredClone(cases);
  repeat.observations[3].basis.frame=extra.p.frame;
  assert.equal(walk(repeat,[extra]).rows[3].unfamiliar,false);
});