import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {digitize,neighbor} from '../../src/gsa/factors/cell-field.mjs';
import {interpret,fieldModel} from '../../src/gsa/factors/field-roles.mjs';
import {keyOf,complete,tick,projectMotion} from '../../src/gsa/factors/motion-field.mjs';
import {FieldStudy,candidates,dispute,predictedSurface,fieldRoute} from '../../src/gsa/factors/field-study.mjs';
import {forecasts,statistics} from '../../scripts/unified/graduate-field-motion.mjs';

const state=(objects,hazards=[])=>({objects,hazards,force:0,held:true});
const grid=(w,h,wall=[])=>({w,h,ground:0,walls:new Set(wall),goals:Array.from({length:w*h},()=>[]),paint:new Map()});
const piece=(i,type=3)=>({i,type});
const axes=[1,2,3,4];
function draw(scale,items=[[1,2,8],[4,3,6]]){
 const width=7*scale,height=5*scale;
 const rows=Array.from({length:height+8},(_,v)=>Array.from({length:width+8},(_,u)=>{
   const x=u-4,y=v-4;
   if(x<0||x>=width)return x===-1?7:x===width?6:0;
   if(y<0||y>=height)return y===-1?8:y===height?9:0;
   return items.find(([i,j])=>i===Math.floor(x/scale)&&j===Math.floor(y/scale))?.[2]??1;
 }));
 return rows;
}
const turn=rows=>rows[0].map((_,x)=>rows.map(row=>row[x]).reverse());
test('recover an unmarked rectangular field after rotations, recolouring and rescaling',()=>{
 for(const scale of [2,3,5,7]){
   let rows=draw(scale);
   for(let a=0;a<4;a++){
     const s=scan(rows),g=interpret(s);
     assert(g);assert.equal(g.scale,scale);
     assert.deepEqual([g.w,g.h],a%2?[5,7]:[7,5]);
     assert.equal(g.start.objects.length,2);
     assert.deepEqual(predictedSurface(g,g.start),digitize(rows,g).values);
     const [favored]=candidates(g,axes,{});
     const {path}=fieldRoute(g,favored,axes,5);
     assert.equal(path.length,2);
     assert(complete(g,path.at(-1).edge.state));
     rows=turn(rows).map(row=>row.map(c=>(c*5+7)%16));
   }
 }
 assert(!interpret(scan(draw(4,[[2,2,7],[3,2,7],[4,1,8]]))));
 assert(!new FieldStudy().propose(scan(draw(4)),[6],10));
});

test('untyped and typed recesses are orientations of one contact relation',()=>{
 const w=7,h=6,v={w,h,sides:[null,1,1,1,1],ground:2,outside:0};
 v.values=Array(w*h).fill(2);v.marks=v.values.map(()=>[]);
 for(const j of [2,3,4,9,11])v.values[j]=4;
 v.values[31]=7;
 const first=fieldModel(v);
 assert.deepEqual(first.goals[10],[null]);
 v.values[3]=8;
 assert(!fieldModel(v));
 v.values[23]=v.values[24]=8;
 const g=fieldModel(v);
 assert.deepEqual(g.goals[10],[8]);assert.equal(g.paint.size,2);
 const law={settle:true,transmit:true};
 assert(complete(g,projectMotion(g,g.start,1,law)));
 assert(!complete(g,projectMotion(g,g.start,1,{...law,transmit:false})));
});

test('collective settling agrees with independent segment packing for every small occupancy',()=>{
 for(let w=2;w<=7;w++)for(let mask=0;mask<3**w;mask++){
   const wall=[],mobile=[];
   for(let i=0;i<w;i++){
     const v=Math.floor(mask/(3**i))%3;
     if(v===1)wall.push(i);
     if(v===2)mobile.push(piece(i,i));
   }
   const g=grid(w,1,wall),s=state(mobile);
   const original=keyOf(s);
   for(const d of [3,4]){
     const expected=[];
     for(const [j,k]of [...wall,w].entries()){
       const from=j?wall[j-1]+1:0;
       const group=mobile.filter(p=>p.i>=from&&p.i<k);
       const start=d===3?from:k-group.length;
       expected.push(...group.map((p,x)=>piece(start+x,p.type)));
     }
     for(const objects of [mobile,[...mobile].reverse()]){
       const next=projectMotion(g,state(objects),d,{settle:true});
       assert.deepEqual(next.objects.sort((x,y)=>x.i-y.i),expected);
     }
   }
   assert.equal(keyOf(s),original);
 }
});

test('freeing a contact can reuse the previous force and an inert button is a rival',()=>{
 const g=grid(6,2),s=state([piece(1),piece(3)]);
 g.goals[1]=[3];g.goals[5]=[3];
 const law={retain:true,release:true,settle:true};
 const a=projectMotion(g,s,4,law);
 assert(complete(g,a));
 const b=projectMotion(g,a,5,law);
 assert.deepEqual(b.objects.map(t=>t.i),[4,5]);
 assert(!b.held);assert(!complete(g,b));
 assert.deepEqual(projectMotion(g,s,5,{}),s);
 assert.equal(projectMotion(g,s,6,law),undefined);
 assert.equal(neighbor(g,6,3,true),11);
 assert.equal(neighbor(g,6,3,false),-1);
});

test('the clock steps once, independently of path length, and warns about transit',()=>{
 const g=grid(8,3,[2,7]),h={x:1,y:0,w:1,h:1,dx:1,dy:0};
 const [back]=tick(g,[h]);assert.equal(back.x,0);assert.equal(back.dx,-1);
 const s=state([piece(9)],[h]),law={settle:true,autonomous:true};
 const v=projectMotion(g,s,4,law);
 assert.equal(v.objects[0].i,15);assert.deepEqual(v.hazards,[back]);
 s.hazards=[{...h,x:3,y:1}];
 assert.equal(projectMotion(g,s,4,law),undefined);
 assert.equal(projectMotion(g,s,4,{...law,autonomous:false}),undefined);
 s.hazards=[{...h,x:0,y:1}];
 assert.equal(projectMotion(g,s,4,law),undefined);
});

test('public disagreement, partial obligations and revision use the same action',()=>{
 const rows=draw(3),s=scan(rows),a=new FieldStudy();
 const trial=a.propose(s,axes,4),g=a.g;
 assert(trial.proof.tests.C13);
 const chosen=trial.command.d;
 const forecast=forecasts(a,axes);
 assert.equal(forecast.length,4);
 const expected=forecast.find(t=>t.action===chosen);
 assert(new Set(expected.rivals).size>1);
 const alternate=a.programs.find(p=>!p.law.settle&&!p.law.wrap);
 const t=projectMotion(g,alternate.state,chosen,alternate.law);
 const next=scan(draw(3,t.objects.map(o=>[o.i%g.w,Math.floor(o.i/g.w),o.type])));
 const feedback=a.observe(s,next,trial.command,false,trial);
 assert(!feedback.ok);assert(feedback.removed>0);
 assert(a.programs.length&&a.programs.every(p=>!p.law.settle));
 assert.equal(a.learned.settle,-1);
 a.boundary();assert.equal(a.learned.settle,-1);
 const future={state:trial.future,law:trial.proof.hypothesis};
 const decision=dispute(g,[future],future,chosen,trial.future);
 assert(!decision.C13);assert.equal(decision.C27.preserved,1);
});

test('risk flags get no exact credit, controls preserve previous checkpoints',()=>{
 const {branches}=statistics([{main:{rivals:[]},branches:[
   {verdict:'risk',actual:'loss',rivals:['risk']},
   {verdict:'risk',restarted:true,rivals:[]}
 ]}],{});
 assert.equal(branches.match,0);assert.equal(branches.warnings,2);
 assert.equal(branches.warningThenLoss,1);assert.equal(branches.warningThenOpening,1);
 assert(!configuration('factoredindication').field);
 assert(configuration('factoredfield').field);
 assert(!configuration('factoredfieldwithoutfield').field);
 const flags=configuration('factoredfieldwithoutsettleretentionseamspacedriftclockcrossingreleaseforcefieldrecall');
 // This historical policy predates interval proofs. Check all seven
 // removals explicitly, as an interval switch has the opposite polarity.
 assert.deepEqual(flags.cellField,{intervals:false,noSettle:true,noRetain:true,noWrap:true,
   noClock:true,noTransmission:true,noRelease:true,noRecall:true});
});
