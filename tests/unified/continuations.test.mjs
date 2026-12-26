import {test} from 'node:test';
import assert from 'node:assert/strict';
import {obligations,precedents,revisit,slices} from '../../src/gsa/factors/continuations.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';
import {expectations,forecastVisit,checkVisit} from '../../src/gsa/factors/itinerary-feedback.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {product} from '../../src/gsa/factors/products.mjs';

test('forced links preserve all solutions and every legal prefix on all directed graphs of order four',()=>{
 const nodes=[0,1,2,3];
 const orders=[[0,1,2,3],[0,2,1,3]];
 for(let mask=0;mask<4096;mask++){
   let index=0;
   const edges=nodes.map(i=>nodes.flatMap(to=>i!==to&&mask&(1<<index++)?[{to}]:[]));
   const valid=orders.filter(p=>p.slice(1).every((v,i)=>edges[p[i]].some(e=>e.to===v)));
   const answer=tour({edges,start:0,goal:3,required:nodes,propagate:true});
   assert.equal(!!answer,!!valid.length);
   if(answer)assert(valid.some(p=>p.slice(1).join()===answer.path.map(t=>t.to).join()));
   for(const p of valid)for(let i=0;i<3;i++){
     const info=obligations(edges,p[i],3,new Set(p.slice(i+1)));
     assert(!info.impossible&&info.options.includes(p[i+1]));
   }
 }
});
test('no premature destination, trapped loop or double use of the same predecessor',()=>{
 const solve=rows=>obligations(rows.map(a=>a.map(to=>({to}))),0,3,new Set([1,2,3]));
 assert(solve([[3],[2],[1],[]]).impossible);
 assert(solve([[1,2],[3],[3],[]]).impossible);
 assert.deepEqual(solve([[2,1],[2],[3],[]]).options,[1]);
 const edges=[[1,2],[3],[3],[]].map(row=>row.map(to=>({to})));
 assert(tour({edges,start:0,goal:3,required:[1],propagate:true}));
});
test('distances count directed decisions, including superposed and disconnected alternatives',()=>{
 const edges=[[3,1,1],[2],[],[2,0],[4]].map(row=>row.map(to=>({to})));
 const result=precedents(edges,2);
 assert.deepEqual(result.distance,[2,1,0,1,Infinity]);
 assert.deepEqual(result.ways,[2,1,1,1,0]);
 assert.equal(precedents(edges,9),undefined);
});
test('a product is covered optimally in arbitrary cyclic orientations without guessing its color order',()=>{
 for(const domains of [[2],[2,2,3],[4,3,2],[3,3,3],[2,4,3,3],[4,4,4,4]]){
   const inputs=domains.map((n,i)=>({p:[i,0],bbox:[i,0,i,0]}));
   const model={...product(domains.map(k=>Array(k)),inputs),domains};
   const limit=model.edges.length-1;
   assert(!slices(model,limit-1));
   const plan=slices(model,limit);
   assert.equal(plan.path.length,limit);
   for(let flips=0;flips<2**domains.length;flips++){
     const values=domains.map((n,j)=>(j+1)%n),visits=new Set([values.join()]);
     for(const {factor:j}of plan.path){
       const d=domains[j];
       values[j]=(values[j]+((flips>>j)&1?1:d-1))%d;
       visits.add(values.join());
     }
     assert.equal(visits.size,limit+1);
   }
   model.edges[0][0].to=0;
   assert(!slices(model,limit));
 }
});
test('return and undo have different history semantics with the same displayed state',()=>{
 const a=[0,1,3,2];
 assert.deepEqual(revisit(a,1,true),{path:[0,1],first:false,removed:2});
 assert.deepEqual(revisit(a,1,false),{path:[0,1,3,2,1],first:false,removed:0});
 assert.deepEqual(revisit(a,4,true),{path:[0,1,3,2,4],first:true});
 assert.deepEqual(a,[0,1,3,2]);
});

test('a display change alone cannot certify a visit, and an earlier acquisition must survive',()=>{
 const grid=(first,focus,retained)=>{
   const r=Array.from({length:25},()=>Array(38).fill(2));
   r[2][3]=first;r[2][28]=6;
   for(let i=0;i<6;i++){
     const x=2+6*i,c=i===focus?13:i===0&&retained?5:12;
     for(let y=12;y<=14;y++)r[y].fill(c,x,x+5);
     r[13][x+1]=i<3?6:8;r[13][x+2]=2;r[13][x+3]=[7,4,11][i%3];
   }
   return scan(r);
 };
 const a=grid(7,0,false);
 const controls=[[3,2],[28,2]].map(p=>a.label(p));
 const population=Array.from({length:6},(_,i)=>a.label([2+6*i,12]));
 const palettes=[[7,4,11],[6,8]];
 const m={...product(palettes,controls),controls,palettes,population};
 const h=expectations(a,m,5),step=m.edges[0][0],prediction=forecastVisit(a,h,step);
 assert.equal(prediction.outcomes.length,2);
 assert(!checkVisit(grid(4,0,true),h,prediction,step).compatible);
 assert(!checkVisit(grid(4,1,false),h,prediction,step).compatible);
 assert(checkVisit(grid(11,2,true),h,prediction,step,true).compatible);
 const second=forecastVisit(grid(11,2,true),h,m.edges[1][0]);
 assert.deepEqual(second.outcomes.map(x=>x.value),[[4,6]]);
});
test('a moved marker and an unchanged external counter are distinct predictions',()=>{
 const scene=x=>{
   const rows=Array.from({length:23},()=>Array(35).fill(2));
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.max(Math.abs(i),Math.abs(j))===2)rows[12+j][x+i]=9;
   rows[12][4]=rows[12][15]=7;
   for(let i=1;i<10;i+=2)rows[1][i]=14;
   return scan(rows);
 };
 const a=scene(4),data=expectations(a,{start:0,law:'coverage',sites:[[4,12],[15,12]],box:[1,8,30,20]},2);
 const step={to:1},expected=forecastVisit(a,data,step);
 assert(!checkVisit(a,data,expected,step).compatible);
 assert(checkVisit(scene(15),data,expected,step,true).compatible);
 assert.equal(data.meters.length,0);
});
