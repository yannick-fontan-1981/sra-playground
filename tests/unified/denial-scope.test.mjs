import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {DenialScope} from '../../src/gsa/factors/denial-scope.mjs';
import {coursePledge} from '../../src/gsa/factors/courses.mjs';
const s=scan(Array.from({length:9},(_,y)=>Array.from({length:14},(_,x)=>y===3&&x%2?(x===11?4:5):2)));
const press=(x,relation='press',length=2)=>({relation,command:{d:6,p:[x,3]},
  utility:1,route:Array(length).fill([x,3])});
const options=()=>[press(5),press(7),press(9,'try')];
const create=(extra={})=>new DenialScope(undefined,{active:true,bind:true,...extra});
function observe(m,p,ref,matched=false,after='a',c=p.command){
  m.seal(s,p,p.command,ref);
  return m.resolve(p,c,'a',after,[{relation:p.relation,id:0},{relation:'other',id:1}],
    [{id:0,matched},{id:1,matched:false}],false,true);
}
function pair(m){
  observe(m,press(1),'first');
  observe(m,press(3),'second');
  return m;
}
test('Generalize the failure only to comparable bids on the same public display',()=>{
  const m=create(),a=options(),variant=press(11);
  observe(m,press(1),'first');
  assert.equal(m.rank(s,a,8),a);
  observe(m,press(1),'again');
  assert.equal(m.rank(s,a,8),a);
  observe(m,press(3),'second');
  const alt=[...a.slice(0,2),variant,a[2]];
  assert.deepEqual(m.rank(s,alt,8),[variant,a[2]]);
  const proof=m.seal(s,variant,variant.command,'test');
  assert.deepEqual(proof.witnesses.map(t=>t.ref),['first','second']);
  assert(proof.active&&proof.different);
  m.resolve(variant,variant.command,'a','a',[],[],false,true);
  assert.equal(m.rank(s,a,8),a);
  assert.equal(m.stats.invoked,1);
  assert.equal(m.stats.avoided,1);
});
test('No extrapolation from an unknown, a secondary failure or another executed command',()=>{
  for(const [matched,c] of [[null],[true],[false,{d:2}]]){
    const m=create(),a=options();
    observe(m,press(1),'first',matched,'a',c);
    observe(m,press(3),'second');
    assert.equal(m.rank(s,a,8),a);
  }
  const m=pair(create()),a=options();
  observe(m,press(7),'third',false,'new');
  assert.equal(m.rank(s,a,8),a);
  assert.equal(m.stats.reopened,1);
  pair(m);m.boundary();assert.equal(m.rank(s,a,8),a);
});
test('Keep a shorter path, another promise, another mechanism and the last remaining choice',()=>{
  const m=pair(create()),a=options(),same=press(5,'other'),p=press(5);
  for(const sequence of [[press(5,'press',1),a[2]],[{...p,pledge:'other'},a[2]],[p],[p,{...same,utility:-2}]])
    assert.equal(m.rank(s,sequence,5),sequence);
  assert.equal(m.rank(s,a,1),a);
  assert.deepEqual(m.rank(s,[p,same,a[2]],3),[same,a[2]]);
  const record=m.seal(s,same,same.command,'turn');
  assert.equal(record.different,false);
  assert.equal(m.stats.avoided,0);
});
test('An observed deferral is distinguishable from changing the decision',()=>{
  const m=pair(create({active:false})),a=options();
  assert.equal(m.rank(s,a,4),a);
  const proof=m.seal(s,a[0],a[0].command,'t');
  assert.equal(proof.active,false);assert.equal(proof.different,false);
  assert.equal(m.stats.held,1);assert.equal(m.stats.invoked,0);
});
test('A simple comparator can ignore role binding or accept a single refutation',()=>{
  const a=options(),m=create({one:true});
  observe(m,press(1),'a');assert.equal(m.rank(s,a,8)[0],a[2]);
  const other=[press(11),a[2]];
  assert.equal(pair(create()).rank(s,other,5),other);
  assert.deepEqual(pair(create({bind:false})).rank(s,other,5),[a[2]]);
});
test('The pledge is the prospective effect, distinct from the immediate sensory focus',()=>{
  assert.equal(coursePledge({live:{predicate:'candidate'}}),'candidate');
  assert.equal(coursePledge({live:{terminal:true}}),'allObligations');
  assert.equal(coursePledge({live:{}}),'symbolProgress');
  assert.equal(coursePledge({steps:[{},{}]}),'localEffect');
  assert.equal(coursePledge({steps:[{}]}),'allObligations');
  assert.equal(coursePledge({trial:true,steps:[{}]}),'localEffect');
});
test('Older pilots and passive, precise, early and loose decisions remain separate',()=>{
  for(const [name,expected] of Object.entries({receivedroles:'0000',testedfocus:'0000',
    observeddenials:'1100',scopeddenials:'1110',earlydenials:'1111',broaddenials:'1010'})){
    const x=configuration('factored'+name);
    assert.equal(['readDenials','bindDenials','useDenials','oneDenial'].map(k=>+!!x[k]).join(''),expected);
  }
});

function interrupted(options={},n=s,matched=null){
  const m=pair(create(options)),seq=optionsList();
  const plan=m.rank(s,seq,5)[0];
  assert.equal(plan,seq[2]);
  const proof=m.seal(s,plan,plan.command,'change');
  assert.equal(proof.active,true);
  m.resolve(plan,plan.command,'a','b',[{id:0,relation:'try'}],[{id:0,matched}],false,true,n);
  return m;
}
const optionsList=options;
const changedSupport=()=>{
  const rows=s.rows.map(row=>row.slice());
  rows[3][1]=4;
  return scan(rows);
};
test('Preserving a local denial requires every bound public witness',()=>{
  const a=options(),n=changedSupport();
  const m=interrupted({local:true});
  assert.equal(m.rank(s,a,4)[0],a[2]);
  assert.equal(m.stats.stableBindings,1);
  assert.equal(m.stats.sustained,1);
  assert.equal(interrupted({local:true},n).rank(n,a,4),a);
  assert.equal(interrupted().rank(s,a,4),a);
});
test('A continuation must be independently proposed again and remain unrefuted',()=>{
  const a=options(),different=[a[0],press(7,'unrelated')];
  const n=changedSupport();
  assert.equal(interrupted({continue:true},n).rank(n,a,4)[0],a[2]);
  assert.equal(interrupted({continue:true},n,false).rank(n,a,4),a);
  assert.equal(interrupted({continue:true},n).rank(n,different,4),different);
  const both=interrupted({continue:true,local:true});
  assert.equal(both.stats.together,1);
  assert.equal(both.stats.alternateOnly,0);
  assert.equal(both.rank(s,different,4)[0],different[1]);
});
test('Even apparently stable observations cannot extend a suspension without limit',()=>{
  const m=pair(create({local:true,continue:true})),a=options();
  for(let i=0;i<9;i++){
    const p=m.rank(s,a,40-i)[0];
    assert.equal(p,a[2]);
    m.seal(s,p,p.command,'fresh'+i);
    m.resolve(p,p.command,'h'+i,'h'+(i+1),[],[],false,true,s);
  }
  assert.equal(m.stats.expired,1);
  assert.equal(m.rank(s,a,15),a);
});
