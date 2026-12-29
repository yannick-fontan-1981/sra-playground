import test from 'node:test';
import assert from 'node:assert/strict';
import {projection,sample} from '../../src/gsa/factors/lattice-projection.mjs';
import {compose} from '../../src/gsa/factors/lattice-growth.mjs';
import {visibleFaces} from '../../src/gsa/factors/lattice-faces.mjs';
import {compatibleAxes,testDisplacement,inspectStep,addressOptions,retarget,resolutionGroups,
  unequalReadings,workingSet,fitOrigins,viewCounts} from '../../src/gsa/factors/lattice-views.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function fixture(){
  const axes=[[0,-4],[4,2],[-4,2]],colors=[9,17,21];
  const sides=axes.map((p,i)=>({cells:[p.map(n=>n/2)],mean:p.map(n=>n/2),ink:colors[i]}));
  const model={sides,bases:[{basis:[[4,6],[-4,6]]}],anchors:[[20,20]],board:[0,0,40,40],zoom:1};
  const input={model,axes,colors,sample:sample(axes),space:projection(axes)};
  const root={origin:[20,20],cell:[0,0,0],depth:0,p:[20,18]};
  const next={origin:[20,16],cell:[1,0,0],from:0,depth:1,p:[20,18],axis:0};
  return {root,next,input};
}
test('W074 M · fixed incidences recover the axes from partial views without relying on centroids',()=>{
  const {input:{model,axes}}=fixture();
  for(const side of model.sides)side.mean=[0,0];
  assert.deepEqual(compatibleAxes(model),[axes]);
  model.sides[0].cells.push(model.sides[2].cells[0]);
  assert.deepEqual(compatibleAxes(model),[]);
  model.sides[0].cells=[];
  assert.deepEqual(compatibleAxes(model),[]);
});
test('W074 P · compare distinct exposed parts at their common translation without counting a hidden witness',()=>{
  const a={axis:1,before:[4,5],after:[7,4]},b={axis:2,before:[8,3],after:[11,2]};
  assert.equal(testDisplacement([a,b],[3,-1]).status,'joint');
  assert.equal(testDisplacement([a,a,{...b,after:null}],[3,-1]).status,'unknown');
  assert.equal(testDisplacement([a,{...b,after:[11,3]}],[3,-1]).status,'separate');
  const {input,root,next}=fixture();
  const paint=items=>{
    const rows=Array.from({length:40},()=>Array(40).fill(0));
    for(const {point:[x,y],c}of visibleFaces(input,items).values())rows[y][x]=c;
    return {rows};
  };
  const before=paint([root]),after=paint([root,next]);
  assert.equal(inspectStep(input,[root],next,before,after).status,'joint');
  after.rows[14][20]=77;
  assert.equal(inspectStep(input,[root],next,before,after).status,'separate');
});
test('W075 M · a support becomes an addressable face with a fresh coordinate frame',()=>{
  const {input,root,next}=fixture();
  assert(!addressOptions(input,[],next.cell).length);
  assert.deepEqual(addressOptions(input,[root],next.cell)[0].p,next.p);
  assert(!addressOptions(input,[root,next],next.cell).length);
  const [choice]=addressOptions(input,[root,next],[2,0,0]);
  assert.equal(choice.from,1);assert.deepEqual(choice.p,[20,14]);
  assert.deepEqual(choice.origin,[20,12]);
});
test('W075 P · move the command to the matching face or disallow the proposed extension',()=>{
  const {input,root,next}=fixture();
  const bad={...next,p:[22,21]};
  const revised=retarget(input,[root,bad]);
  assert.deepEqual(revised.placed[1].p,[20,18]);
  assert.deepEqual(bad.p,[22,21]);assert.equal(revised.replaced.length,1);
  assert(!retarget(input,[root,{...bad,cell:[0,0,2]}]));
});
test('W076 M · a coarse view cannot identify conflicting fine signatures in one bin',()=>{
  const points=[{p:[0,2],signature:0},{p:[1,2],signature:1},{p:[1,3],signature:1}];
  const wide=resolutionGroups(points,[2,1]),high=resolutionGroups(points,[1,2]);
  assert.equal(wide[0].distinct,2);assert.equal(wide[0].value,undefined);
  assert.deepEqual(high.map(t=>t.value),[0,1]);
});
test('W076 P · vary just one pitch, recover the address and reject an inconsistent sampling phase',()=>{
  let rejected=0;
  for(const [sx,sy]of [[1,2],[2,1],[2,4],[4,2]]){
    const {input}=fixture(),a=8/sx,b=8/sy,tokens=[];
    for(let y=0;y<b;y++)for(let x=0;x<a;x++)
      tokens.push(input.colors[input.sample(sx*(x+.5)-4,sy*(y+.5)-4)]);
    input.target={a,b,tokens};
    const all=[...unequalReadings(input,[sx,sy])];
    const accepted=all.filter(chart=>compose(input,chart).cost===1);
    assert.equal(accepted.length,1);assert.deepEqual(accepted[0].scale,[sx,sy]);
    rejected+=all.length-accepted.length;
  }
  assert(rejected>0);
});
test('W077 M · footprint retains the transient working edge and permits a hollow centre',()=>{
  const steps=[{shift:[-2,0],cells:[[0,0]],access:[[-1,0]]},{shift:[0,0],cells:[[0,0]]}];
  assert.deepEqual(workingSet(steps),[{point:[-2,0],stage:0},{point:[-3,0],stage:0},{point:[0,0],stage:1}]);
});
test('W077 P · alternate anchors preserve workspace rather than just the final silhouette',()=>{
  const steps=[{shift:[-2,0],cells:[[0,0]],access:[[-1,0]]},{shift:[0,0],cells:[[0,0]]}];
  const model={board:[0,0,13,9],anchors:[[3,3],[9,3]],reserved:new Set(['8,3'])};
  const r=fitOrigins(model,steps);
  assert.equal(r.fits[0].stage,0);assert.deepEqual(r.choice,[9,3]);
  model.reserved.add('6,3');
  assert(!fitOrigins(model,steps).choice);
  assert(fitOrigins(model,steps.slice(1)).choice);
});
test('The geometric view and lexicon switches remain distinct',()=>{
  assert(configuration('factoredlatticeviews').latticeViews);
  assert(!configuration('factoredlatticeviewswithoutlatticeviews').latticeViews);
  assert.equal(viewCounts().terminal,0);
});

import {occlusion,reveal,supportLife,continuationKey,compareAccess,rebuild} from '../../src/gsa/factors/lattice-history.mjs';
function layers(){
  const {input,root}=fixture();
  const path=[root];
  for(const cell of [[1,0,0],[1,1,0],[1,1,1],[2,1,1]]){
    const [piece]=addressOptions(input,path,cell);
    assert(piece);path.push(piece);
  }
  return {input,path};
}
test('W078 M · coincident images conceal distinct owners, including equal pigments',()=>{
  const {input,path}=layers(),o=occlusion(input,path);
  assert(o.covered.length>0);
  assert(o.covered.some(t=>t.equal&&t.owner.join()!==t.foreground.join()));
  assert.deepEqual(path[0].origin,path[3].origin);
  assert.notDeepEqual(path[0].cell,path[3].cell);
});
test('W078 P · remove the foreground in the prediction, identify newly exposed owners then restore the insertion slot',()=>{
  const {input,path}=layers(),r=reveal(input,path,4);
  assert(r.restored&&r.different);assert.equal(r.returned,3);
  assert.equal(r.sameAppearance,1);
  assert(!reveal(input,path,8));
});
test('W079 M · distinguish the last use of an attachment from the end of its visibility',()=>{
  const {input,path}=layers(),spans=supportLife(input,path);
  assert.deepEqual(spans[1],{item:1,needed:[2],last:2,visible:false});
  assert(spans.at(-1).visible);assert.deepEqual(spans.at(-1).needed,[]);
});
test('W079 P · a missing support may require a paid and admissible removal after construction',()=>{
  const {input,path}=layers(),omit=1,remove=()=>({command:{d:7},cost:1});
  assert(!rebuild(input,path,{omit,budget:7}).path);
  assert(!rebuild(input,path,{omit,budget:5,remove}).path);
  const paid=rebuild(input,path,{omit,budget:6,remove});
  assert.equal(paid.mode,'dismantle');assert.equal(paid.cost,6);
  assert(!rebuild(input,path,{omit,limit:0}).complete);
  assert.deepEqual(rebuild(input,path).path.map(t=>t.cell),path.map(t=>t.cell));
});
test('W080 M · equal addresses preserve competing visible ownership when two orders overlap',()=>{
  const chart={list:[{cells:[[7,1]]},{cells:[[5,2]]},{cells:[[5,2]]}]};
  const [root,a,b]=[[0,0],[0,1],[1,0]].map((address,site)=>({site,address,depth:Number(site>0)}));
  const order=()=>continuationKey([root,a,b],chart),swap=()=>continuationKey([root,b,a],chart);
  assert.notEqual(order(),swap());
  chart.list[2].cells=[[6,2]];
  assert.equal(order(),swap());
  chart.list[2].cells=[[5,2]];b.depth++;
  assert.equal(order(),swap());
});
test('W080 P · compare access rights and continuation costs despite indistinguishable views',()=>{
  const {input,path}=layers(),left=path.slice(0,3);
  const a=compareAccess(input,left,left,{left:{permissions:['take'],paid:4}});
  assert(a.sameImage&&!a.equal);assert.deepEqual(a.changed,['paid','permissions']);
  assert(compareAccess(input,left,[...left]).equal);
  const b=compareAccess(input,path,path.filter((_,i)=>i!==1));
  assert(b.sameImage&&!b.equal);assert(b.changed.includes('inventory'));
});
