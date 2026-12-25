import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {groundAfter,describePlaces,attributes,checkPurposes,weight} from '../../src/gsa/factors/purposes.mjs';
import {purposesFor,abstract} from '../../scripts/unified/teach-purposes.mjs';
import {evidence,digest,read} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

function field(pos){
  const a=Array.from({length:30},()=>Array(30).fill(0));
  for(let y=3;y<27;y++)for(let x=3;x<27;x++)a[y][x]=8;
  for(const x of [7,13])a[13][x]=6;
  for(let y=6;y<9;y++)for(let x=21;x<24;x++)a[y][x]=2;
  a[7][22]=9;
  a[7][pos]=10;
  return a;
}
test('induction uses only relations to infer a role across rotations and renamings',()=>{
  const rotate=a=>a[0].map((_,j)=>a.map(r=>(r[j]+5)%16).reverse());
  const pair=[field(10),field(13)];
  function describe(frames,d){
    const space=groundAfter(scan(frames[1]),scan(frames[0]),d);
    assert.equal(space.step,3);
    return [...describePlaces(space.area,scan(frames[1])).values()].map(t=>t.mask).sort((a,b)=>a-b);
  }
  assert.equal(new Set(attributes).size,attributes.length);
  assert.deepEqual(describe(pair,4),describe(pair.map(rotate),2));
});
test('the final effect is a weak label and cannot enter the opening features',()=>{
  const raster=x=>field(x).flat().map(t=>t.toString(16)).join('');
  const lesson=(d)=>abstract([10,13,16,19].map((x,i)=>({w:30,d:i===3?d:4,frame:raster(x),credit:i===3})));
  const a=lesson(4).results,b=lesson(2).results;
  const masks=r=>r.finish.flatMap(t=>[...t.yes,...t.no]).sort((a,b)=>a-b);
  assert(masks(a).length>3);assert.deepEqual(masks(a),masks(b));
  assert.notDeepEqual(a.finish[0].yes,b.finish[0].yes);
  assert.deepEqual(a.visit,b.visit);
});
test('a single positive judgement has no vote and consensus has a limited contribution',()=>{
  const role=(visit,finish)=>({visit:{value:visit},finish:{value:finish}});
  assert.equal(weight(role(.99,.5)),0);
  assert.equal(weight(role(.42,.94)),0);
  assert.equal(weight(role(.8,.99)),.02);
  assert(weight(role(.8,.99),0,true)>.02);
  assert(weight(role(.8,.99),50)<.02);
});
test('the anonymous lesson excludes the entire receiving fold and refuses unexpected data',async()=>{
  const bank=read(evidence+'U28-bank.json.gz'),data=read(evidence+'U72-purposes.json.gz');
  assert.equal(digest(bank.identities),data.partition);
  const examples=read(evidence+'U60-mentors.json.gz');
  assert.equal(digest(examples),data.mentors);
  assert.equal(Object.values(data.counts).reduce((s,t)=>s+t.levels,0),330);
  for(const [i,fold] of data.folds.entries()){
    assert.deepEqual(fold.donors,bank.cohorts[i].train.filter(c=>examples.some(m=>m.code===c)));
    assert.deepEqual(fold.test,bank.cohorts[i].test);
    assert.equal(digest(fold.models),fold.hash);
    for(const code of fold.test){
      assert(!fold.donors.includes(code));
      assert.deepEqual(purposesFor(code),fold.models);
    }
  }
  const code=data.folds[0].test[0];
  const [lesson]=await trainingPacket('factoredpurpose',code);
  assert.deepEqual(lesson.purposes,purposesFor(code));
  const [control]=await trainingPacket('factoredpurposewithoutpriors',code);
  assert(!('purposes' in control));
  assert.throws(()=>checkPurposes({...lesson.purposes,source:code}));
  assert.throws(()=>checkPurposes({...lesson.purposes,finish:{...lesson.purposes.finish,position:[0,0]}}));
});
