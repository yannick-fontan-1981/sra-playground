import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {enumerateAllocations} from '../../src/gsa/knowledge/common/finite-allocations.mjs';
import {perceive,chooseExtent,fitExtent,prioritize,reflect,construct,
  anticipate,reanchor} from '../../src/gsa/knowledge/common/collective-extent.mjs';
import {extent,contrast,paired} from '../../scripts/unified/transmission/extent.mjs';

function room(extra={}){
  const cost=measure({...initialEffort(),...extra},{direct:true});
  return {cost,g:generation(cost,'test'),remaining:20};
}
function layout(reverse=false){
  const image=Array.from({length:38},()=>Array(44).fill(9));
  for(let y=10;y<=26;y++)for(let x=10;x<=34;x++)
    image[y][x]=!((x-10)%8)||!((y-10)%8)?7:0;
  for(const [j,n]of [2,2,1].entries()){
    for(let i=0;i<n;i++)image[7-2*i][14+8*j]=12;
  }
  for(const [j,n]of [3,2].entries()){
    const y=14+8*j;
    for(let i=0;i<n;i++)image[y][7-2*i]=12;
    for(let x=14;x<=30;x++)image[y][x]=11;
    for(const d of [-2,2]){
      const m=reverse?30:14;
      image[y+d/2][m]=image[y][m+d/2]=11;
      image[y+d][m]=image[y][m+d]=6;
    }
  }
  return image;
}
function instance(image=layout()){
  return perceive(scan(image),[6],room().g);
}
test('Infer the two populations and their varying supports without referring to a palette',()=>{
  const img=layout(),x=instance(img);
  assert.deepEqual(x.paths,[[0,1,2],[3,4,5]]);
  assert.deepEqual(x.limits,[[2,2,1],[3,2]]);
  const flip=img[0].map((_,i)=>img.map(t=>15-t[i]));
  assert.deepEqual(instance(flip).limits,[[3,2],[2,2,1]]);
  assert.deepEqual(instance(flip).paths,[[0,2,4],[1,3,5]]);
  assert.deepEqual(instance(layout(true)).paths,[[2,1,0],[5,4,3]]);
  assert.deepEqual(instance(img.map(t=>t.toReversed())).limits,[[1,2,2],[3,2]]);
  img[7][14]=9;
  assert.equal(instance(img),undefined);
  assert.equal(perceive(scan(layout()),[1,2],room().g),undefined);
  assert.equal(perceive(scan(layout()),[6],room({edges:1}).g),undefined);
});
test('A marked origin at each end and a junction do not supply an ordered extent',()=>{
  const a=layout(),b=layout();
  for(const d of [-2,2]){
    a[14+d/2][30]=a[14][30+d/2]=11;
    a[14+d][30]=a[14][30+d]=6;
  }
  assert.equal(instance(a),undefined);
  b[18][22]=11;
  assert.equal(instance(b),undefined);
});
test('Count repeated claims and enforce lower bounds jointly',()=>{
  const fields=[0,1].map(i=>({i,permitted:[0,1,2]}));
  const claims=(_,v)=>v?[0,...Array(v).fill(1)]:[];
  for(let a=0;a<=3;a++)for(let b=0;b<=5;b++){
    const target=new Map([[0,a],[1,b]]);
    const z=enumerateAllocations({fields,least:target,most:target,claims,
      step:()=>true,room:()=>true,retain:()=>true});
    const expected=[];
    for(let i=0;i<=2;i++)for(let j=0;j<=2;j++)
      if(Number(i>0)+Number(j>0)===a&&i+j===b)expected.push([i,j]);
    assert.equal(z.incomplete,false);assert.deepEqual(z.possible,expected);
  }
});
test('Feasibility can reverse the initial direction either way',()=>{
  for(const reverse of [false,true]){
    const x=instance(layout(reverse)),r=room();
    if(!reverse)x.extent.reverse();
    const p=fitExtent(x,r.g,r.cost);
    assert.equal(p.stats.law,reverse?'suffix':'prefix');
    assert.deepEqual(p.actions,[2,4]);
    assert.equal(p.stats.worlds,1);
    assert(p.trials.some(t=>t.lower===5));
    const choice=prioritize(x,p.actions,r.g,r.cost);
    assert.equal(choice.site,4);
    assert.deepEqual(choice.expected[0].change,[3,4]);
    assert.equal(prioritize(x,p.actions,r.g,r.cost,{noDiscrimination:true}).site,2);
  }
});
test('An incomplete search cannot supply an action and a contrary intervention forces revision',()=>{
  for(const cap of [{walks:0},{edges:5},{search:2}]){
    const z=room(cap);
    assert(!chooseExtent(instance(),'prefix',z.g,z.cost).actions);
  }
  const x=instance(),r=room(),why={};
  const offer=construct(x,{id:'a',ref:'b',law:{}},r,()=>true,r.g,{},why);
  const p=anticipate(x,null,offer.steps[0],r.cost);
  assert(!anticipate(x,null,offer.steps[1],r.cost));
  const noisy=layout();
  noisy[22][22]=8;noisy[22][30]=8;
  const v=reflect(x,null,scan(noisy),p,r.cost);
  assert.equal(v.revision.replan,true);assert.deepEqual(x.extent,['suffix']);
  assert.equal(x.plan,undefined);
  assert.equal(reanchor(x,scan(noisy),[6],r.cost).stop,undefined);
  assert(reanchor(x,scan(layout()),[6],r.cost).stop);
});
test('The teaching channel accepts canonical declarations only',()=>{
  assert.equal(extent.length,24);
  for(const sample of [...Object.values(contrast),...Object.values(paired)])assert(sample);
  assert(admission({lessons:extent,controls:{}}));
  assert.throws(()=>admission({lessons:extent,controls:{alias:true}}));
  const changed=structuredClone(extent);
  changed[1].plan=[];
  assert.throws(()=>admission({lessons:changed,controls:{}}));
});
