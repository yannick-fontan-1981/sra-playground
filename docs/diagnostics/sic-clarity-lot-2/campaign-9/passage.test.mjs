import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {observedControlTest} from '../../../../src/sic/observed-control-test.ts';
import {capturePassages} from '../../../../src/sic/passage-proof.ts';

function sample(pitch=3, offsets=[0], changed=true, centrePartner=false) {
  const prior=[{ink:3,cell:[1,1]}, {ink:2,cell:[4,3]}], pieces=[{ink:3,cell:[2,1]},prior[1]];
  const gate=[2,3], gates=[{cell:gate,before:false,after:true}];
  const board=()=>Array.from({length:pitch*5},()=>Array(6*pitch).fill(0));
  const before=board(),after=board(),mid=Math.floor(pitch/2);
  for(const left of offsets){
    const paint=(rows,[x,y],ink)=>rows[pitch*y+mid+1][pitch*x+mid+left]=ink;
    for(const [rows,actors] of [[before,prior],[after,pieces]])for(const a of actors)paint(rows,a.cell,a.ink);
    if(changed)paint(before,gate,4);
  }
  if(centrePartner)for(const image of [before,after])image[3*pitch+mid+1][4*pitch+mid+2]=2;
  const ref=(n,rows)=>'demo:epoch:1:revision:'+n+':frame:'+createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
  const a=ref(1,before),b=ref(2,after), from=prior[0].cell, to=pieces[0].cell;
  const choice={criterion:'actors.test_control_link',capturedAt:{level:1,sequence:0,stepIndex:0,observationRef:a},evidence:[a],
    facts:{actor:3,actors:prior,from,to,command:'ACTION4',index:0,
      directions:[{action:'ACTION4',axis:[1,0],evidence:a}],control:{at:to,passages:[gate],release:false},
      routeLeg:{actor:3,from,end:to,gates:[{cell:gate,open:true}]},relay:{addedSupports:[],movedLoads:[]}}};
  const r={sessionId:'demo',command:4,sequence:1,fromLevel:1,toLevel:1,nativeCheck:{
    matched:true,reason:'actor_outcome_observed',observationRef:b,
    observationFacts:{kind:'relay_pair',beforeRef:a,afterRef:b,prior,pieces,gates}}};
  const observation=observedControlTest(choice,r,{before,after});
  assert.ok(observation);
  const step={action:1,latest:1,count:1,command:4,choice,reasoning:{observation,evidenceRef:b}};
  return [step,r,before,after];
}

test('An opening gets its own two public crops without replacing the actor view',()=>{
  for(const args of [sample(),sample(5,[2])]){
    const [step,r,before,after]=args;
    const original=JSON.stringify(args);
    const proof=capturePassages(step,r,before,after);
    assert.equal(proof?.length,1);
    const [{cell,window:[l,t,u,v],box:[x,y,right,bottom],before:a,after:b}]=proof;
    assert.deepEqual(cell,[2,3]);
    assert.deepEqual(a,before.slice(t,v+1).map(row=>row.slice(l,u+1)));
    assert.deepEqual(b,after.slice(t,v+1).map(row=>row.slice(l,u+1)));
    assert.equal(a[(y+bottom)/2][(x+right)/2],4);
    assert.equal(b[(y+bottom)/2][(x+right)/2],0);
    assert.equal(JSON.stringify(args),original);
  }
});

test('A centred stationary partner can disambiguate adjacent changed pixels',()=>{
  const [proof]=capturePassages(...sample(3,[0,1],true,true));
  assert.equal(proof.window[0]+proof.box[0],7);
});

test('No overlay on ambiguous grids, unchanged centres, stale frames, grouped steps or a different claim',()=>{
  assert.equal(capturePassages(...sample(3,[0,1])),undefined);
  assert.equal(capturePassages(...sample(3,[0],false)),undefined);
  for(const alter of [
    a=>a[0].reasoning.observation={},
    a=>a[0].reasoning.evidenceRef='other',
    a=>a[0].count=2,
    a=>a[1].nativeCheck.observationFacts.beforeRef='foreign',
    a=>a[1].nativeCheck.observationFacts.gates[0].before=true,
    a=>a[1].toLevel=2,
    a=>a[2][0][0]++,
    a=>a[3][0][0]++,
    a=>a[3].pop(),
  ]){
    const args=sample();
    alter(args);
    assert.equal(capturePassages(...args),undefined);
  }
});
