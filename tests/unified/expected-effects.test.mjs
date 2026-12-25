import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measurements} from '../../src/gsa/factors/changes.mjs';
import {confusion,claims,align,within,teachers,file} from '../../scripts/unified/teach-forecasts.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {mentors} from '../../scripts/unified/distill-records.mjs';

function picture(x,y,ink=9){
  const rows=Array.from({length:16},()=>Array(16).fill(8));
  rows[y][x]=ink;rows[y][x+1]=ink;
  return scan(rows);
}
test('independent visual tests distinguish motion along an axis and a change of appearance',()=>{
  const a=picture(6,6),b=picture(8,6),c=picture(6,8);
  const east=measurements(a,b,{d:4});
  assert(east.shifted&&east.ahead&&!east.contrary&&!east.offAxis&&!east.recolor);
  const away=measurements(a,b,{d:3});
  assert(!away.ahead&&away.contrary);
  assert(measurements(a,c,{d:4}).offAxis);
  assert.equal(measurements(a,b,{d:6,p:[8,6]}).ahead,undefined);
  assert(measurements(a,b,{d:6,p:[8,6]}).arrival);
  const dye=measurements(a,picture(6,6,1),{d:5});
  assert(!dye.shifted&&dye.recolor&&dye.replacement);
});
test('a comparison uses the preceding observed field and current forecast only',()=>{
  assert.deepEqual(claims(true,false),{true:true,changed:true});
  assert.deepEqual(claims([4,1],[3,1]),{changed:true,empty:false,longer:false,shorter:false,allChange:false,partial:true});
  assert(!('changed' in claims([1],undefined)));
  assert.equal(confusion([{x:false,y:false}]).balanced,null);
});
function experiment(signals,option){
  return Array.from({length:6},(_,l)=>signals.map((x,k)=>({level:l+1,turn:k,
    intervention:option==='confound'?1+Number(x):1,
    visible:{item:option==='invert'&&l>=4?!x:x},
    answers:[{relation:'public',signals:{question:x},matched:true,laws:[]}]}))).flat();
}
test('constant, phase-only and menu-only matches cannot be transferred',()=>{
  const repeated=Array.from({length:16},(_,i)=>i%2===0);
  const varied=[true,false,false,true,true,true,false,true,false,false,false,true];
  const run=(seq,cfg)=>align(experiment(seq,cfg),6)[0];
  assert.equal(run(repeated.map(()=>true)).status,'unbound');
  assert.equal(run(repeated).control,'periodic');
  assert.equal(run(varied,'confound').control,'underspecified');
  assert.equal(run(varied,'invert').status,'disputed');
  assert.equal(run(varied).control,'retained');
  assert.equal(within([{level:1,intervention:2,x:false,y:false}],1).auc,null);
});
test('one row for each proposal, with missing or contradicted evidence preserved',()=>{
  const data=read(file);
  assert.equal(data.mentors,digest(mentors));
  for(const m of mentors){
    const report=data.reports.find(r=>r.code===m.code);
    const human=read('docs/unified/distillation/cases/'+m.code+'.json');
    assert.equal(report.record,m.hash);
    assert.deepEqual(report.reviews.map(t=>t.law),human.reviews.map(t=>t.law));
    if(!m.evidence.endsWith('.json.gz')){
      assert(!teachers(m).length);
      assert(report.reviews.every(t=>!t.questions&&!t.eligible.length));
    }
  }
  for(const q of data.reports.flatMap(t=>t.claims).filter(t=>t.control==='retained')){
    assert(q.check.span>=3&&q.conditioned.mass>=3&&q.conditioned.auc>=.75);
    assert(q.check.correlation>q.delay.correlation);
  }
});
