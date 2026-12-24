import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareContact,EpisodeMemory,predictContact,projectEpisodes } from '../../src/gsa/episode-memory.mjs';
import { compile,contact } from '../../src/gsa/structural.ts';
import { fact } from '../../src/sic/algebra/inference.ts';

const directions=[[0,-1],[0,1],[-1,0],[1,0]];
function pair(d,mode='advance',size=3){
  const delta=directions[d-1],at=i=>[7+delta[0]*i,8+delta[1]*i].join();
  const scene=(step,body)=>{
    const tiles=new Map();
    for(let j=0;j<3;j++){
      const ink=j===step?7:j===body?9:4;
      const pixels=Array(size*size).fill(ink);
      if(ink===9)pixels[size]=1;
      tiles.set(at(j),{uniform:ink===4,object:ink===9,pixels});
    }
    return {scene:{active:{cell:at(step),ink:7},tiles},shape:{pitch:size,phase:[0,0],floor:4}};
  };
  const a=scene(0,1),b=mode==='still'?a:scene(1,2);
  return {a,b,at,action:'ACTION'+d};
}

test('announced contact, persistent identity, public result and anonymized incidence',()=>{
  for(const size of [3,4,7])for(const d of [1,2,3,4]){
    const {a,b,action}=pair(d,'advance',size);
    const log=new EpisodeMemory(o=>o.field);
    const before={o:{field:a,observation_ref:'start'}},after={o:{field:b,observation_ref:'end'}};
    const trial={seq:11,source:'start',action:{action_ref:action}};
    const forecast=log.predict(before,trial);
    assert.equal(forecast.prediction,'advance-together');
    forecast.step[0]=555;
    assert.deepEqual(log.export(),[]);
    assert.throws(()=>log.predict(before,trial));
    assert.throws(()=>log.receive({trial,before,after:before}));
    assert.equal(log.receive({trial,before,after}).result,'advance-together');
    assert.equal(log.receive({trial,before,after}),undefined);
    const events=log.export();
    const [e]=projectEpisodes(events,3);
    const axis=[-64,64,-1,1][d-1];
    assert.deepEqual(e,{group:3,ticket:0,from:'before/0',to:'after/0',kind:'contact',
      actor:0,end:axis,body:axis,dest:2*axis});
    events[0].front[0]++;
    assert.throws(()=>projectEpisodes(events,3));
    assert.equal(log.export()[0].seq,11);
  }
});

test('credits, refusals, occlusion and conflicting identities cannot produce positive examples',()=>{
  const {a,b,at,action}=pair(4);
  const test=predictContact(a,action);
  assert.equal(predictContact(a,'ACTION5'),undefined);
  assert.equal(compareContact(a,a,test),'remain');
  assert.equal(compareContact(a,undefined,test),'unresolved');
  b.scene.tiles.set('0,0',structuredClone(b.scene.tiles.get(at(2))));
  assert.equal(compareContact(a,b,test),'unresolved');
  b.scene.tiles.delete('0,0');
  b.scene.tiles.set(at(2),structuredClone(a.scene.tiles.get(at(2))));
  assert.equal(compareContact(a,b,test),'identity-lost');
  b.scene.tiles.set(at(2),structuredClone(a.scene.tiles.get(at(1))));
  b.scene.tiles.get(at(2)).pixels[1]=10;
  assert.equal(compareContact(a,b,test),'unresolved');
  a.scene.tiles.get(at(2)).uniform=false;
  assert.equal(predictContact(a,action),undefined);
  assert.deepEqual(projectEpisodes([{result:'remain'},{result:'unresolved'}],2),[]);
  const log=new EpisodeMemory(o=>o.field);
  const before={o:{field:pair(4).a,observation_ref:'begin'}};
  const trial={source:'begin',action:{action_ref:action},seq:1};
  log.predict(before,trial);
  log.receive({before,after:{o:{observation_ref:'other'}},trial,credit:true});
  assert.deepEqual(projectEpisodes(log.export(),2),[]);
});

test('novel orientation requires real variation when matching an episode',()=>{
  const evidence=d=>{
    const {a,action}=pair(d);
    return {...predictContact(a,action),result:'advance-together',source:'s',ref:'r'};
  };
  const key='west';
  const scene=contact({actor:'a',body:'b',input:key,axis:'w',rear:'r',middle:'m',front:'f'},'query');
  scene.push(fact('horizontal',{actor:'a'},'query'));
  const probe=events=>compile(0,projectEpisodes(events,1)).project(scene,'displaces',key);
  assert(!probe([evidence(1),evidence(2)]));
  assert.deepEqual(new Set(probe([evidence(1),evidence(3)]).varied),new Set(['horizontal','vertical']));
});
