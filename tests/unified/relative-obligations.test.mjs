import test from 'node:test';
import assert from 'node:assert/strict';
import {configure,wins,indexWorld,closed,transition,ray} from '../../src/gsa/factors/processes.mjs';
import {orders,anchoredOrder} from '../../src/gsa/factors/routes.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {fragments,overlay,evaluateFragments} from '../../src/gsa/factors/occluded-links.mjs';
import {dependencies,throughOpenGate,recompose} from '../../src/gsa/factors/obligations.mjs';

import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';

function domain(w,h,base,conditions,reflectors,wet=[]){
 const axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
 const cells=Array.from({length:w*h},(_,i)=>({i,p:[i%w,Math.floor(i/w)]}));
 const step=axis.map(([u,v])=>cells.map(({p:[x,y]})=>
   x+u<0||x+u>=w||y+v<0||y+v>=h?-1:(y+v)*w+x+u));
 const g=indexWorld({w,h,count:w*h,cells,step,conditions,reflectors,
   gates:conditions.flatMap(c=>c.linked),base:{turn:0,crates:[],bridges:[],threats:[],...base},
   floor:0,signal:9,water:cells.map(t=>wet.includes(t.i)),wall:cells.map(()=>false)});
 configure(g,g.base,{op:'all'});
 return g;
}

function latent(w=9,hue=5){
 const x=w-6,point=(u,v)=>u+v*w;
 const p=point(x,4),control=point(x+2,6),q=point(x+4,6);
 const a=point(x,2),b=p+w;
 const conditions=[{hue,plates:[control],linked:[]},
   {hue:hue+1,plates:[a,b],linked:[{i:w-1,open:false,dir:4}]}];
 const g=domain(w,9,{agents:[p+4,q+w],crates:[p-2],mirrors:[p,q]},conditions,
   [p,q].map(i=>({i,directions:[1,3],incline:-1})),[a-1,a+1,a-w,a+w]);
 for(const [i,value]of [[p,hue],[q,0]]){
   g.cells[i].ends=[0,7,value,7];g.cells[i].vertices=[9,3,7,3];
 }
 return {g,p,q,a,b,control};
}
test('a missing response may distinguish a masked layer but cannot create a receiver on the observed surface',()=>{
 const {g,p}=latent();
 const marks=fragments(g);
 assert.equal(marks.length,1);
 assert.equal(marks[0].place,p);
 const memory={support:0,contradictions:0};
 assert.equal(overlay(memory,marks,g),undefined);
 assert.deepEqual(evaluateFragments(memory,marks,g,[]),[]);
 assert.equal(memory.support,0);
 const visible={barrier:g.barrier.slice()};
 visible.barrier[p]={key:5,dir:2,reversed:true};
 const proof=evaluateFragments(memory,marks,visible,[p]);
 assert(proof[0].matched);
 const {other}=overlay(memory,marks,g);
 assert(!g.barrier[p]&&other.barrier[p].condition===other.conditions[0]);
 assert.equal(g.conditions[0].linked.length,0);
 visible.barrier[p].dir=1;
 assert(!evaluateFragments(memory,marks,visible,[p])[0].matched);
 assert.equal(overlay(memory,marks,g),undefined);
 g.cells[p].vertices=[0,3,7,3];
 assert.deepEqual(fragments(g),[]);
});
test('two effects jointly open a third receiver on shifted, recoloured domains and fail without the missing layer',()=>{
 for(const [width,hue]of [[9,5],[11,3],[13,2]]){
   const {g,p,q,a,b,control}=latent(width,hue);
   const {other}=overlay({support:1,contradictions:0},fragments(g),g);
   const target=other.conditions[1];
   const commands=[{},{}];
   const prior={...g.base,agents:[p-2,q+width],crates:[p+4]};
   assert.equal([...dependencies(g,prior,g.conditions[1])].length,0);
   const pairs=[...dependencies(other,prior,target)];
   assert.equal(pairs.length,1);
   assert.deepEqual([pairs[0].a.end,pairs[0].b.end,pairs[0].moved],[a,control,b]);
   const after=transition(other,g.base,5,commands);
   assert.deepEqual(after.crates,[a]);
   assert.deepEqual(after.mirrors,[b,q]);
   assert.equal(after.agents[0],control);
   assert(!closed(after,target.linked[0]));
   const rival=transition(g,g.base,5,commands);
   assert(rival.mirrors.includes(p)&&closed(rival,target.linked[0]));
   assert.deepEqual(g.base.mirrors,[p,q]);
   other.water[a-1]=false;
   assert.equal([...dependencies(other,prior,target)].length,0);
 }
});
test('back face, competing images and blocked paths do not silently authorize a swap',()=>{
 const g=domain(5,5,{agents:[17],mirrors:[12],crates:[11,13]},[],[{directions:[1,3],incline:-1}]);
 assert.equal(ray(g,g.base,17,1),undefined);
 assert.equal(ray(g,g.base,7,2),11);
 assert.equal(ray({...g,twoSided:true},g.base,17,1),13);
 const v=domain(5,5,{agents:[12],mirrors:[10,14]},[],
   [{directions:[1,4],incline:1},{directions:[1,3],incline:-1}]);
 assert.equal(transition(v,v.base,5,[{}]),undefined);
 assert(transition({...v,allowOverlap:true},v.base,5,[{}]));
});
test('the eight frames are permutations of physical operator references, including restricted menus',()=>{
 const ops=[1,2,3,4,5,-2].map(command=>({command}));
 const variants=[ops,...orders(ops)];
 assert.equal(new Set(variants.map(t=>t.map(v=>v.command).join())).size,8);
 for(const frame of variants){
   assert.deepEqual(new Set(frame),new Set(ops));
   assert.equal(frame.at(-1),ops.at(-1));
   assert.equal(frame[4],ops[4]);
 }
 assert.deepEqual([...orders(ops.slice(1))],[]);
});
test('independent withdrawals keep their original names and alter only their own option',()=>{
 const base=configuration('factoredrelative');
 for(const [key,option]of Object.entries({directcontest:'noDirectContest',oriented:'noOriented',
    singleimage:'noSingleImage',fragments:'noFragments',layerprediction:'noLayerPrediction',
    obligations:'noChains',framecontest:'noRegionFrames'})){
   assert.deepEqual(configuration('factoredrelativewithout'+key),{...base,[option]:true});
 }
});
test('the actor and destination axes follow rotations and abstain when they are indeterminate',()=>{
 const ops=[1,2,3,4,5,-2].map(command=>({command}));
 const frame=(agents,sites)=>anchoredOrder({w:7,sites},{agents,turn:0},ops)?.map(t=>t.command);
 assert.deepEqual(frame([4,37],[15,16]),[1,2,4,3,5,-2]);
 assert.deepEqual(frame([28,19],[9,16]),[3,4,2,1,5,-2]);
 assert.equal(frame([0,32],[10,11]),undefined);
 assert.equal(frame([3,38],[9,11]),undefined);
});

function nested(w=11,mirror=false){
 const p=(x,y)=>y*w+(mirror?w-1-x:x);
 const wet=Array.from({length:6},(_,y)=>[p(4,y),p(8,y)]).flat();
 const input=p(1,4),gate=p(9,3);
 const base={agents:[input,p(2,1)],crates:[p(3,4),p(7,4)],bridges:[p(4,1),p(4,2),p(8,0)],mirrors:[]};
 const g=domain(w,6,base,[{plates:[input],linked:[{i:gate,open:true}]}],[],wet);
 g.sites=[p(10,2),p(10,4)];
 for(let y=0;y<6;y++)if(y!==3)g.wall[p(9,y)]=true;
 const rules=[{permute:true},{area:2}];
 return {g,rules,gate,input};
}
test('a temporary opening merits a substitute before carrying support across two separated regions',()=>{
 for(const [w,r]of [[11,false],[13,true]]){
   const {g,rules,input}=nested(w,r);
   const search=(budget,models=rules)=>recompose(throughOpenGate,g,g.base,models,budget,[1,2,3,4,6],
     new Set(),{expanded:0},true);
   const path=search(40);
   assert(path&&path.path.length<=40);
   assert.deepEqual(path.chain.parts.map(q=>q.label),['secure','transfer','join','arrive']);
   let state=g.base;
   for(const {edge,command}of path.path){
     state=transition(g,state,command,rules);
     assert.deepEqual(state,edge.state);
     assert(state.crates.includes(input));
     assert(!closed(state,g.gates[0]));
   }
   assert(wins(g,state));
   assert(!search(1));
   assert(!search(40,[{},rules[1]]));
   assert(g.base.agents.includes(input));
   g.conditions[0].op='any';
   assert(!search(40));
 }
});

test('recovery may be deferred only by a fresh complete and affordable alternative',()=>{
 const {g}=nested();
 const lessons=new Inferences([],{});
 const study=new Relative([]);
 const step=(command,agents)=>({command,edge:{state:{agents}}});
 study.scene=g;
 study.path=[step(-2,[5,6]),step(4,g.sites)];
 const earlier={ref:'earlier'},request={...earlier,commands:[1,2,3]};
 lessons.verified={ref:'earlier',study,law:'motion'};
 const ask=(left=4,menu=[4,6])=>lessons.continuation(menu,left,earlier,request);
 assert.deepEqual(ask(),{law:'motion',source:'earlier',remaining:2,next:-2,insteadOf:'undo',restorationCost:4});
 assert(!ask(1));
 assert(!ask(4,[4]));
 study.path.at(-1).edge.state.agents=[0,1];
 assert(!ask());
 study.path.at(-1).edge.state.agents=g.sites;
 earlier.ref='later';
 assert(!ask());
 earlier.ref='earlier';
 lessons.restore();
 assert(!ask());
});
test('a second frame must preserve the original menu, exhausted budget and excluded commands',()=>{
 const {g,rules}=nested();
 const omit=new Set([3]);
 let calls=0;
 const solve=(world,s,model,left,menu,avoid,cost)=>{
   assert.equal(world,g);
   assert.equal(avoid,omit);
   assert.equal(left,19);
   assert.deepEqual(menu.slice().sort(),[1,2,3,4,6]);
   calls++;
   cost.expanded+=2;
   if(menu[0]===4)return {path:[]};
 };
 const ask=enabled=>recompose(solve,g,g.base,rules,19,[1,2,3,4,6],omit,{expanded:0},enabled);
 assert(!ask(false));
 assert.equal(calls,1);
 assert.equal(ask(true).frame[0],4);
 assert.equal(calls,3);
});