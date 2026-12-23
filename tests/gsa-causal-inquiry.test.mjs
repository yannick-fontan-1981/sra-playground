import test from 'node:test';
import assert from 'node:assert/strict';
import {effect,Inquiry} from '../src/gsa/causal-inquiry.mjs';
import {RelationSearch,interpretations,route} from '../src/gsa/causal-relations.mjs';

const raster=()=>Array.from({length:64},()=>Array(64).fill(0));
function block(rows,x,y,w,h,ink){
 for(let j=y;j<y+h;j++)rows[j].fill(ink,x,x+w);
}
const action=id=>({action_ref:'ACTION'+id,data:{}});
const board=(rows,ref='start')=>({o:{observation_ref:ref,frame_hash:ref,
 available_action_refs:[1,2,3,4,5,6].map(i=>'ACTION'+i)},rows,left:30,inputs:[1,2,3,4].map(action)});
function socket(n,x,y,gx,gy,color){
 const r=raster();
 block(r,x,y,n,n,color);r[y+1][x+1]=0;
 block(r,gx,gy,n,n,color);block(r,gx+1,gy+1,n-2,n-2,0);
 return r;
}
test('a coupled effect requires a near and distant change, not just a running clock',()=>{
 const x=raster(),y=raster(),c={...action(6),data:{x:12,y:13}};
 y[51][42]=7;
 assert.equal(effect(x,y,c).label,'remote');
 y[12][12]=8;assert.equal(effect(x,y,c).label,'coupled');
});
test('a conserved translation must agree with the proposed axis',()=>{
 const x=raster(),y=raster();
 block(x,4,10,3,3,2);block(y,8,10,3,3,2);
 assert.equal(effect(x,y,action(4)).label,'shift');
 // Rule out apparent reverse translation of a second ink by erasing mass.
 y[50][2]=9;
 assert.equal(effect(x,y,action(3)).label,'diffuse');
});
test('an intervention with more support than the clock can replace a refuted no-op',()=>{
 const lab=new Inquiry();lab.boundary();
 const b=board(raster()),y=board(raster(),'after');y.rows[45][50]=3;
 for(const id of [1,1,1,1,1,1,2,2,2,1]){
   const c=action(id),p=lab.before(b,c);
   assert(!p.observed);lab.after(b,c,id===1?b:y,false);
 }
 const bad={rule:'repeat',command:action(1)};
 const v=lab.choose(b,bad);assert.equal(v.command.action_ref,'ACTION2');
 assert.equal(lab.choose(b,{...bad,test:()=>true}).rule,'repeat');
 const forecast=lab.before(b,v.command);
 assert.equal(forecast.rival,'fixed');assert.equal(forecast.expect,'diffuse');
 lab.after(b,v.command,y,true);assert.equal(forecast.observed.label,'credit');
 lab.boundary();assert.equal(lab.choose(b,bad),bad);
});
test('changed shape, palette and position reuse only successful axis bindings',()=>{
 const p=new RelationSearch();
 const send=(n,x,y,gx,gy,c)=>board(socket(n,x,y,gx,gy,c));
 const first=p.propose(send(5,20,10,40,10,6));
 assert.equal(first.command.action_ref,'ACTION4');
 assert.equal(first.test(send(5,15,10,40,10,6)),false);
 const revised=p.propose(send(5,15,10,40,10,6));
 assert.equal(revised.command.action_ref,'ACTION3');
 assert(revised.test(send(5,20,10,40,10,6)));
 p.boundary();
 const transfer=p.propose(send(6,12,14,42,14,7));
 assert(transfer.induction.experiment.reused);
 assert.equal(transfer.command.action_ref,'ACTION3');
 assert.equal(transfer.test(send(6,6,14,42,14,7)),false);
 assert.equal(p.propose(send(6,6,14,42,14,7)).command.action_ref,'ACTION4');
 p.boundary();
 const other=p.propose(send(4,38,30,14,30,9));
 assert(other.induction.experiment.reused);assert.equal(other.command.action_ref,'ACTION3');
});
test('ambiguous destinations and occlusion cannot confirm an actuator',()=>{
 const b=socket(6,10,10,40,10,7);
 const policy=new RelationSearch();
 assert.equal(policy.propose(board(b)).test(board(raster(),'blank')),false);
 assert.equal(policy.propose(board(b)),undefined);
 const other=socket(6,10,10,10,40,7);
 for(let y=40;y<46;y++)b[y]=other[y];
 assert.deepEqual(interpretations(b),[]);
});
test('a graph prediction needs real bridges and a feasible remaining budget',()=>{
 const r=raster();
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   block(r,8+i*8,8+j*8,4,4,!i&&!j?1:i===3&&j===2?4:2);
   if(i<3)block(r,12+i*8,8+j*8,4,4,3);
   if(j<2)block(r,8+i*8,12+j*8,4,4,3);
 }
 r[9][9]=0;
 const [m]=interpretations(r);
 assert.equal(m.kind,'bridge');
 const state={...m,current:m.start,width:64,height:64,forbidden:new Set()};
 assert.equal(route(state,4),undefined);
 assert.equal(route(state,5).length,5);
 state.forbidden.add('8,8,2');state.forbidden.add('8,8,4');
 assert.equal(route(state,20),undefined);
});