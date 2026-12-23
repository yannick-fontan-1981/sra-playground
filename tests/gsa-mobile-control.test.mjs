import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MobileControl,readControl,switched,assessControl} from '../src/gsa/mobile-control.ts';import {measureNativeObservation,publicFrameHash} from '../src/logos-engine/v6-native-observer.ts';
async function draw(active,positions=[[2,3],[5,4]],pitch=3,inks=[11,7]){
 const frame=Array.from({length:64},()=>Array(64).fill(4));
 for(let y=pitch;y<8*pitch;y++)for(let x=pitch;x<8*pitch;x++)frame[y][x]=1;
 const m=pitch>>1;
 positions.forEach(([x,y],i)=>{
   for(let j=0;j<pitch;j++){
     frame[y*pitch+j][x*pitch+m]=inks[i];
     frame[y*pitch+m][x*pitch+j]=inks[i];
   }
   if(i===active)frame[y*pitch][x*pitch+m]=0;
 });
 const o=await measureNativeObservation({frame_rows:frame,frame_hash:await publicFrameHash(frame),level:1,levels_completed:0,state:'NOT_FINISHED',available_action_refs:[1,2,3,4,5,6].map(n=>'ACTION'+n)},1,'isolated');
 return {o,rows:frame,left:16,inputs:[]};
}
const direction=n=>({action_ref:'ACTION'+n,data:{}});
const pick=(pitch=3)=>({action_ref:'ACTION6',data:{x:5*pitch+(pitch>>1),y:4*pitch+(pitch>>1)}});

test('marker alone does not establish control, both movers are forecast before the direction',async()=>{
  for(const pitch of [3,5]){
    const before=await draw(0,undefined,pitch,[9,13]);
    const marked=await draw(1,undefined,pitch,[9,13]);
    const control=new MobileControl();
    control.observe(before,{command:pick(pitch)},marked);
    const prediction=control.forecast(marked,direction(2));
    assert.equal(prediction.expected,'5,5');
    assert.equal(prediction.alternative,'2,4');
    assert.equal(prediction.measured,false);
    const field=readControl(marked);
    assert.equal(assessControl(field,field,prediction),'stationary');
    const moved=await draw(1,[[2,3],[5,5]],pitch,[9,13]);
    assert.equal(assessControl(field,readControl(moved),prediction),'selected-moved');
    const other=await draw(1,[[2,4],[5,4]],pitch,[9,13]);
    assert.equal(assessControl(field,readControl(other),prediction),'previous-moved');
  }
});

test('a miss, unchanged focus, or a moving board cannot start the experiment',async()=>{
  const a=readControl(await draw(0)),b=readControl(await draw(1));
  assert.equal(switched(a,b,{...pick(),data:{x:0,y:0}}),undefined);
  assert.equal(switched(a,a,pick()),undefined);
  assert.equal(switched(a,readControl(await draw(1,[[2,4],[5,4]])),pick()),undefined);
});

test('simultaneous displacement and absent or duplicated actors stay unconfirmed',async()=>{
  const a=await draw(0),b=await draw(1);
  const control=new MobileControl();
  control.observe(a,{command:pick()},b);
  const p=control.forecast(b,direction(1)),field=readControl(b);
  const coupled=readControl(await draw(1,[[2,2],[5,3]]));
  assert.equal(assessControl(field,coupled,p),'coupled');
  assert.equal(assessControl(field,undefined,p),'unreadable');
  coupled.scene.actors.push(coupled.scene.active);
  assert.equal(assessControl(field,coupled,p),'unreadable');
});

test('a direction remapping refutes the forecast but can be learned from a single isolated translation',async()=>{
  const control=new MobileControl();
  const a=await draw(0),b=await draw(1),c=await draw(1,[[2,3],[4,4]]);
  control.observe(a,{command:pick()},b);
  const p=control.forecast(b,direction(1));
  assert.equal(assessControl(readControl(b),readControl(c),p),'unexpected-motion');
  control.observe(b,{rule:'control-check',command:direction(1)},c);
  assert.equal(control.forecast(c,direction(1)),undefined);
  const d=await draw(0,[[2,3],[4,4]]);
  control.observe(d,{command:{...pick(),data:{x:13,y:13}}},c);
  const remapped=control.forecast(c,direction(1));
  assert.equal(remapped.measured,true);
  assert.equal(remapped.expected,'3,4');
  assert.equal(new MobileControl().forecast(c,direction(1)),undefined);
});

test('a stale frame, missing action or zero budget cannot issue the test',async()=>{
  const a=await draw(0),b=await draw(1),control=new MobileControl();
  control.observe(a,{command:pick()},b);
  assert.equal(control.propose({...b,left:0}),undefined);
  assert.equal(control.propose({...b,o:{...b.o,available_action_refs:['ACTION6']}}),undefined);
  assert.equal(control.forecast({...b,o:{...b.o,observation_ref:'another'}},direction(1)),undefined);
  assert.equal(control.propose(b).rule,'control-check');
});
