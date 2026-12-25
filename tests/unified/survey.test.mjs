import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Atlas} from '../../src/gsa/factors/atlas.mjs';
import {aperture,sampleWindow} from '../../src/gsa/factors/aperture.mjs';
import {inspect} from '../../src/gsa/factors/instruments.mjs';

const empty=()=>Array.from({length:14},()=>Array(14).fill(0));
function draw(row){
  const a=empty();
  for(let j=0;j<row.length;j++){
    const x=2+2*(j%3),y=2+2*Math.floor(j/3);
    for(const u of [x,x+1])for(const v of [y,y+1])a[v][u]=+row[j];
  }
  return scan(a);
}
const window={a:3,b:3,p:[4,4],bbox:[2,2,7,7],scale:2};
test('a detached island outweighs an apparent symmetry of a fragment in a calibrated window',()=>{
  const s=draw('880880000');
  const display=sampleWindow(s,window,0);
  const {t,background}=aperture(s,display);
  const n=draw('880880008');
  const full=sampleWindow(n,t,background);
  const fragment={...display,measured:false};
  const target={...display,p:[11,11],scale:1};
  assert.equal(full.mass,5);
  assert.equal(inspect(n,[fragment,target],true)({display,target}),undefined);
  const observation=inspect(n,[fragment,full,target],true)({display,target});
  assert.equal(observation.after,full);
  assert(!observation.acquired);
  const mixed=n.rows.map(row=>row.slice());
  mixed[6][6]=1;
  assert.equal(sampleWindow(scan(mixed),t,background),undefined);
  assert.equal(aperture(scan(mixed),display),undefined);
});
test('a covered cell supplies a past reference only to simulations',()=>{
  const panel=x=>{
    const a=empty();
    for(let j=0;j<8;j++)a[2][j+x]=j%2+1;
    return scan(a);
  };
  const a=panel(1),b=panel(5),m=new Atlas(a,{});
  m.observe(b.rows,'second');
  assert(!m.project(b,[]));
  m.observe(a.rows,'third');
  const saved=structuredClone(a.rows);
  const projection=m.project(a,[]);
  const {scene}=projection;
  assert.equal(scene.original,a);
  assert.deepEqual(a.rows,saved);
  assert.equal(scene.rows[2][12],2);
  assert.deepEqual(scene.remembered({bbox:[12,2,12,2]}),{refs:['second'],places:[[12,2,2]]});
  assert.equal(scene.remembered({bbox:[13,2,13,2]}),undefined);
  assert(scene.mapRole(scene.label([12,2])).assumed);
  assert.equal(m.project(a,[{t:{signature:'absent'}}]),undefined);
  m.instruments.set('window',[8,2,12,2]);
  assert.equal(m.project(a,[]).scene.rows[2][12],0);
});
test('maps, curiosity, sampling and distance bounds have separate interventions',()=>{
  const before=configuration('factoredrhythm'),now=configuration('factoredsurvey');
  assert(now.survey);
  assert.deepEqual({...now,survey:false},before);
  assert.deepEqual(configuration('factoredsurveywithoutsurvey'),before);
  for(const [k,v] of Object.entries({rebuild:'noRebuild',seek:'noSeek',aperture:'noAperture',
    interval:'noInterval',supportshape:'noSupportFilter',functional:'noFunctionalTarget',
    unlocated:'noUnlocated',preferaction:'noPreferAction'})){
    assert.deepEqual(configuration('factoredsurveywithout'+k),{...now,[v]:true});
  }
  assert.deepEqual(configuration('factoredsurveywithoutrebuildseek'),{...now,noRebuild:true,noSeek:true});
});
test('a plan on the remembered map sees a trajectory inferred after the first spatial query',()=>{
  const a=draw('880880008'),m=new Atlas(a,{});
  const t=a.label([2,2]);
  const b={t,rate:2,sign:[1,1],observation:{floor:new Map([[0,1]])}};
  const p=draw('880880000');
  m.observe(p.rows,'hidden');
  m.wide=2;
  const field=m.offer({},p,[],3,[{...b,t:p.label([2,2])}],[],{noSeek:true});
  assert.notEqual(field.scene,p);
  assert.equal(field.groups()[0].timed,undefined);
  const movement=[{p:[10,9],locations:[[10,9],[10,11]]}];
  field.live[0].timed=movement;
  assert.equal(field.groups()[0].timed,movement);
  assert.equal(field.groups()[0].parts[0],field.scene.label([2,2]));
  assert.notEqual(field.groups()[0].parts[0],p.label([2,2]));
});
test('memory citations require the last observation, its location and a matching value',async()=>{
  const {origin}=await import('../../scripts/unified/survey-results.mjs');
  const a=new Map([['1,0',{ref:'earlier',color:7,i:4}]]);
  const view=[[2,2,0]];
  const ref={places:[[1,0,7]],refs:['earlier']};
  assert.deepEqual(origin(a,view,ref),[[1,0,7,4]]);
  assert.throws(()=>origin(a,view,{...ref,refs:['different']}));
  assert.throws(()=>origin(a,view,{...ref,places:[[2,0,7]]}));
  assert.throws(()=>origin(a,view,{...ref,places:[[1,0,4]]}));
  assert.throws(()=>origin(a,[[2,7,0]],ref));
});
