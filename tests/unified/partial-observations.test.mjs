import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {summarize,intraRun} from '../../src/gsa/knowledge/common/carry-affordance.mjs';
import {frameOf,integrate} from '../../src/gsa/knowledge/common/aperture.mjs';
import {questions} from '../../src/gsa/knowledge/common/recover-view.mjs';
import {symmetries} from '../../src/gsa/knowledge/common/carried-discrepancy.mjs';
import {validateLessons} from '../../src/gsa/knowledge/common/extended-lessons.mjs';
import {visibility,contrast} from '../../scripts/unified/transmission/visibility.mjs';

const budget=()=>measure(initialEffort());
const gen=()=>generation(budget(),'test');
test('the portable declaration has no entry for a learned role, patch or target',()=>{
  assert(Object.keys(contrast).every(k=>/^[a-z]+$/.test(k)));
  assert.equal(visibility.length,13);
  const t=structuredClone(visibility);
  const view=t.find(t=>t.proposition.kind==='visibility');
  view.scope={target:[13,1]};
  assert.throws(()=>validateLessons(t));
  for(const k of ['fresh','schema','roles','motion','joined','derive','unordered'])
    assert.deepEqual(contrast[k].lessons,visibility);
});
const descriptor={focus:{kind:'body',at:[10,10]},floor:4,pitch:3,box:[9,9,11,11]};
const size={width:2,height:2,step:2,empty:0,values:[1,1,1,-1]};
function memory(){
  return {actor:'body',pitch:3,background:4,reading:{...size,box:[17,11,20,14]},
    example:{...size,step:1,box:[2,2,3,3]},
    pose:[30,2],clock:14,targets:[{location:[16,8]}],action:3,
    groups:new Map([['token',{sites:['secret-place'],samples:[]}]]),
    tracks:[{token:'token',cases:2,maps:[[1,0,3,2]],rhythm:{period:8},sites:['secret']}],
    stock:new Map(),motion:{observations:new Map([['cue',{free:true,count:2,fixed:null}]])}};
}
test('summaries are value copies, not retained episodes or phases',()=>{
  const source=memory(),x=summarize(source,gen());
  assert.deepEqual(Object.keys(x).sort(),['actor','background','example','motion','pitch','reading','symbols']);
  const item=x.symbols.get('token');
  assert.deepEqual(item,{role:'orientation',maps:[[1,0,3,2]],samples:2});
  source.tracks[0].maps[0].fill(0);
  source.motion.observations.get('cue').free=false;
  assert.deepEqual(item.maps,[[1,0,3,2]]);
  assert.equal(x.motion.get('cue').free,true);
  assert.deepEqual(x.reading,{width:2,height:2,step:2,empty:0});
});
test('a draft from the validated credit expires on other boundaries and rejects a new support',()=>{
  const m=intraRun(),read=h=>m.lookup(h??descriptor,gen());
  assert(!read());
  m.settle(memory(),budget());
  assert(!read());
  m.boundary(false);
  assert(read());
  assert(!read({...descriptor,pitch:7}));
  assert(!read({...descriptor,floor:6}));
  assert(!read({...descriptor,focus:{kind:'other'}}));
  assert(!intraRun().lookup(descriptor,gen()));
  m.boundary(false);
  assert(!read());
  m.settle(memory(),budget());
  m.boundary(true);
  assert(!read());
});
function image(left=5,right=23,figure=false,obstruction=false){
  const rows=Array.from({length:32},()=>Array(40).fill(0));
  for(let i=left;i<=right;i++)for(let j=2;j<=20;j++)rows[j][i]=4;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i<2||j<2)rows[24+j][30+i]=1;
  if(figure){
    for(let i=17;i<=21;i++)for(let j=11;j<=15;j++)rows[j][i]=0;
    rows[12][18]=rows[13][18]=rows[13][19]=7;
  }
  if(obstruction)rows[13][16]=2;
  return scan(rows);
}
const fresh=(prior,after=image())=>frameOf(after,image(2,20),descriptor,[1,2,3,4],prior,gen());
test('a cold aperture and a retained scale both recover a single isolated shape',()=>{
  assert(!fresh(undefined,image(2,20)));
  const f=fresh(),s=fresh(summarize(memory(),gen()));
  assert.ok(f.support.common>f.support.disagree&&f.support.lose&&f.support.reveal);
  assert.deepEqual(f.reading.values,size.values);
  assert.deepEqual(f.reading,s.reading);
  const wrong=summarize(memory(),gen());wrong.reading.step=3;
  assert(!fresh(wrong));
});
test('covering is not erasure; an unobstructed contradictory view removes the old target',()=>{
  for(const eraseView of [false,true]){
    const x=fresh();
    const a=integrate(x,image(5,23,true),gen(),{eraseView});
    assert.deepEqual(a.shown,['19,13']);
    assert.equal(x.sites.get('16,13').margin,true);
    const h=integrate(x,image(1,14),gen(),{eraseView});
    assert.equal(h.unseen.length,eraseView?0:1);
    assert.equal(x.targets.size,eraseView?0:1);
    const r=integrate(x,image(),gen(),{eraseView});
    assert.equal(x.targets.size,0);
    assert.equal(r.denied.length,eraseView?0:1);
  }
});
test('the margin cannot explain a distinct obstruction outside the reference box',()=>{
  const x=fresh();
  integrate(x,image(5,23,true,true),gen());
  assert(!x.sites.get('16,13').open);
});
test('an unbound function can disappear from the need without supplying a method or gesture',()=>{
  const x=fresh();
  const o=integrate(x,image(5,23,true),gen());
  const v=x.reading.values.map(()=>0);
  x.symmetries=symmetries(x.reading,v,v,gen());
  const q=questions(x,o,gen());
  assert.deepEqual(q.absent,['orientation','ink']);
  x.labels.set('unknown',{role:'ink'});
  assert.deepEqual(questions(x,o,gen()).absent,['orientation']);
  x.labels.get('unknown').revoked=true;
  assert.deepEqual(questions(x,o,gen()).absent,['orientation','ink']);
  assert(!('action' in q||'method' in q));
});
