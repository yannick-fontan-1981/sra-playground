import test from 'node:test';
import assert from 'node:assert/strict';
import { rotate,compareExams,changeEvents,estimates } from '../../scripts/unified/situated-study.mjs';

test('direction controls rotate the tracked footprint and rectangular view together',()=>{
  const t={frame:[[2,1,1],[3,1,1]],left:new Map([['one',[1,0,2,1]],['two',[0,1,0,1]]])};
  const [q]=rotate([t],1);
  assert.deepEqual(q.frame,[[3,2],[1,1],[1,1]]);
  assert.deepEqual(q.left.get('one'),[0,1,1,2]);
  assert.deepEqual(q.left.get('two'),[0,0,0,0]);
  assert.deepEqual([...rotate([t],4)],[t]);
  assert.deepEqual([...rotate([t],0)],[t]);
});

test('two coherences can observe the same change but do not count as independent trials',()=>{
  const a={id:'C11',value:true,majority:false,signs:[true,true,undefined]};
  const b={id:'C15',value:true,majority:true,signs:[true,false,true]};
  const c={id:'C24',value:false,majority:true,signs:[false,true,false]};
  const [picked]=changeEvents([{votes:[c,b,a]},{votes:[c]}],3);
  assert.deepEqual(picked.votes,[{...a,signs:[true,undefined,true]}]);
  assert.throws(()=>changeEvents([{votes:[a,{...b,value:false}]}],3));
});

const row=(frame,x,y)=>({
  exchange:{source:'view:frame:'+frame,command:'try',expectations:{world:{
    investigation:{programs:[['p','A'],['q','B']]},
  }}},receipt:{subscribers:{world:{investigation:{A:x,B:y}}}},
});
const r={unified:{decisions:[row('1',true,null),row('2',false,false),
  row('2',false,true),row('3',null,null)]}};
const e=(at,coherence,expected,value,majority=true)=>({
  at,coherence,expected,value,majority,application:coherence==='A'?'p':'q',
});
test('each strategy is assessed on the same available outcomes with majority fallback',()=>{
  const left={exams:[e(2,'A',false,false),e(2,'B',false,false),e(3,'A',true,false),e(3,'B',false,true,false)]};
  const right={exams:[e(3,'B',true,true,false)]};
  const gestures=compareExams(r,[left,right]);
  assert.deepEqual(gestures.map(t=>t.fresh),[true,true,false]);
  const [a,b]=estimates([{code:'z',gestures,cases:[left,right]}]);
  assert.deepEqual([a.all,b.all,a.majority,b.majority],[5,5,1,1]);
  assert.deepEqual([a.issued,a.correct,a.withFallback,a.gestures,a.better,a.worse],[4,2,3,2,1,0]);
  assert.equal(a.distinctDelta,2);
  assert.deepEqual([b.issued,b.correct,b.withFallback,b.gestures,b.better,b.worse],[1,1,2,1,1,0]);
  assert.equal(b.distinctDelta,0);
  assert.throws(()=>compareExams(r,[{exams:[e(1,'B',false,true)]}]));
  assert.throws(()=>compareExams(r,[{exams:[e(3,'A',true,false,false)]}]));
  assert.throws(()=>compareExams(r,[{exams:[{...e(1,'A',false,true),application:'q'}]}]));
});
