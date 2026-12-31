import test from 'node:test';
import assert from 'node:assert/strict';
import {readQuantities,featuresAt,distanceTo} from '../../src/gsa/knowledge/atlas/quantity-links.mjs';
import {quantitativeHypotheses,projectCount,settle,view} from '../../src/gsa/knowledge/atlas/quantity-effects.mjs';
import {firstRoutes} from '../../src/gsa/knowledge/atlas/first-routes.mjs';

function plate(labels=[1,2,3]){
  const pixels=Array.from({length:52},()=>Array(66).fill(9));
  function frame(x,y,r,hue,count){
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
      if(Math.max(Math.abs(dx),Math.abs(dy))===r)pixels[y+dy][x+dx]=hue;
    for(let i=0;i<count;i++)pixels[y][x-1+2*i]=hue;
  }
  for(let k=0;k<3;k++){
    const x=11+19*k;
    frame(x,16,7,k+1,[0,2,1][k]);
    pixels[12][x]=1+(k+2)%3;
    for(let dy=19;dy<=21;dy++)pixels[dy][x]=1+(k+1)%3;
    frame(x,37,3,labels[k],[2,0,1][k]);
  }
  return pixels;
}
test('Count correspondence is read from the raster under an independent palette and turn',()=>{
  const src=plate();
  for(const frame of [src,src[0].map((_,i)=>src.map(row=>10-row[i]).reverse())]){
    const x=readQuantities(frame);
    assert(!x.lack,x.lack);
    assert.deepEqual(x.start,[0,2,1]);
    assert.deepEqual(x.goals,[{kind:'same-parts',sample:[2,0,1]}]);
    assert.deepEqual(featuresAt(x,x.reading,0),{compact:1,elongated:2,nearest:2,own:0,elsewhere:3});
    assert.equal(distanceTo(x.goals[0],x.start),4);
    assert.equal(quantitativeHypotheses(x).length,16);
  }
  const prior=readQuantities(src);
  src[48][9]=3;
  const v=readQuantities(src,prior);
  assert.deepEqual(v.looseParts,[{owner:2,p:[9,48]}]);
  assert.equal(featuresAt(v,v.reading,0).compact,2);
  assert.equal(featuresAt(v,v.reading,0,true).compact,1);
});
test('Correspondences can be underspecified or interchangeable',()=>{
  const r=readQuantities(plate([4,5,3]));
  assert.deepEqual(r.goals.map(g=>g.sample),[[2,0,1],[0,2,1]]);
  const s=readQuantities(plate([5,5,5]));
  assert.equal(s.goals[0].kind,'inventory');
  assert.equal(distanceTo(s.goals[0],s.start),0);
  const f=plate();
  f[12][11]=9;
  assert.equal(readQuantities(f).lack,'missing-peer');
});
test('The pending part occurs on the next turn even on silence',()=>{
  const scene=readQuantities(plate());
  const laws=quantitativeHypotheses(scene);
  const law=laws.find(t=>t.deferred&&t.peer==='compact'&&t.step===1);
  const before=structuredClone(scene.reading);
  const a=projectCount(scene,law,scene.reading,0);
  assert.deepEqual(view(a),[1,2,1,0,0,0]);
  const b=settle(scene,law,a);
  assert.deepEqual(view(b),[1,2,2,0,0,0]);
  assert.deepEqual(projectCount(scene,law,b,-1),b);
  assert.deepEqual(scene.reading,before);
});
test('A reachable successor can have lost the only solution. Missing search does not prove loss',()=>{
  const transitions=[[1,2],[2,3],[2,2],[3,3]];
  const route=(edges,n=2)=>firstRoutes(0,[0,1],n,String,(s,k)=>transitions[s][k],
    [s=>s===3,s=>s===2],{search:5,edges});
  const x=route(20);
  assert.deepEqual(x.choices[0],[{act:0,status:'shortest',steps:[0,1]},{act:1,status:'exhausted'}]);
  assert.deepEqual(x.choices[1].map(z=>z.steps),[[0,0],[1]]);
  assert.equal(route(2).choices[0][0].status,'unknown');
  assert.equal(route(2).choices[1][1].status,'feasible');
  assert.equal(route(20,1).choices[0][0].status,'exhausted');
  assert.equal(route(0).paid.edges,0);
});

import {createQuantityReader} from '../../src/gsa/knowledge/atlas/quantity-reader.mjs';
const portable={feature:'compact',sign:1,limit:1,scope:'paired-public-change'};
test('The consumer locates the carrier and the threatened contact before choosing',()=>{
  const actions=[];
  for(const memory of [null,portable])for(const direct of [false,true]){
    const reader=createQuantityReader(memory,{direct});
    const frame=plate();
    const x=reader.consider({frame,menu:[6],remaining:3});
    const {act,window,used}=x.proof.projection;
    assert.deepEqual(x.command.p,memory?[11,16]:[30,16]);
    actions.push({act,window,used});
    if(memory)assert.deepEqual(window.threats,[{act:2,neededBy:0,until:0,holder:[2],remaining:0}]);
    x.command.p[0]=0;
    x.proof.facts.reading.values[0]=99;
    const c=reader.commit({command:{d:6,p:[30,16]}});
    assert.equal(c.own,!memory);
    const next=plate();
    next[16][31]=9;
    const review=reader.receive({frame:next});
    assert.equal(review.source,'unconditional-prior');
    assert.deepEqual(review.after,[1,2]);
    if(memory){
      assert.deepEqual(review.predicted,[]);
      assert.equal(review.disagreesAt,1);
    }
    assert(reader.journal[0].branches<=32);
    assert.deepEqual(reader.journal[0].proof.facts.reading.values,[0,2,1]);
    assert.equal(reader.journal[0].proof.models.length,16);
    reader.boundary({credit:true});
    assert.deepEqual(reader.samples(),[]);
  }
  for(const [a,b]of [[0,1],[2,3]])assert.deepEqual(actions[a],actions[b]);
});
test('An irreversible disagreement under competing finalities does not justify a guess',()=>{
  const frame=plate([4,5,3]);
  frame[16][10]=1;
  const l=createQuantityReader();
  assert.equal(l.consider({frame,menu:[5,6],remaining:1}),undefined);
  assert.equal(l.journal[0].reason,'irreversible-disagreement');
  // A different reader can still act. Never count an unobserved terminal change.
  const z=l.commit({command:{d:6,p:[11,16]}});
  assert.equal(z.own,false);
  assert.deepEqual(l.receive({credit:true}),{status:'credit',measured:false});
  assert.equal(l.samples().length,0);
});

import {subject,arms} from '../../scripts/unified/pulse-subject.mjs';
import {archive} from '../../scripts/unified/pulse-attempt.mjs';
test('The examiner seal does not change after feedback, and a third party has its own forecast',()=>{
  const bank=archive();
  for(const name of [...Object.keys(arms),'induce']){
    const reader=subject(name,portable),frame=plate();
    const decision=reader.consider({frame,remaining:4,menu:[5,6]});
    const command={d:6,p:[30,16]};
    reader.commit({command});
    const sealed=bank.stamp({decision,prior:reader.evidence()});
    const evidence=bank.read(sealed);
    const f=plate();
    f[16][31]=9;
    reader.receive({frame:f,credit:false});
    const receipt=reader.cost();
    assert(receipt.branches<=32);
    assert.deepEqual(evidence,bank.read(sealed));
    if(name==='observe'){
      assert.deepEqual(decision.command.p,[11,16]);
      assert.equal(decision.authority,'simple');
    }
    if(name==='transfer'){
      assert.equal(evidence.prior.issued.own,false);
      assert.equal(evidence.prior.issued.act,1);
      assert.equal(evidence.prior.proof.models.length,16);
    }
  }
});
