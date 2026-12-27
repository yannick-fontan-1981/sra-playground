import assert from 'node:assert/strict';
import test from 'node:test';
import {indexWorld,identify,transition,wins} from '../../src/gsa/factors/processes.mjs';
import {transport,meetingPoints,precursors} from '../../src/gsa/factors/transport-cut.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const push={translation:true,from:[1,0],to:[2,0],chain:true};
const pull={translation:true,from:[-1,0],to:[0,0]};
const rules=[push,pull],menu=[1,2,3,4,6];
function room(w,h,base,land,sites){
 const axes=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
 const cells=Array.from({length:w*h},(_,i)=>({i,p:[i%w,Math.floor(i/w)]}));
 const step=axes.map(([x,y])=>cells.map(({p:[a,b]})=>
   a+x<0||a+x>=w||b+y<0||b+y>=h?-1:(b+y)*w+a+x));
 return indexWorld({count:w*h,w,h,step,cells,sites,conditions:[],gates:[],reflectors:[],
   base:{turn:0,crates:[],mirrors:[],threats:[],bridges:[],...base},wall:cells.map(t=>Number(base.sills?.includes(t.i)??false)),
   water:cells.map(t=>Number(!land(t.i,...t.p)))});
}
// A synthetic yard with staggered supplies on both sides of the feed.
function shape(transpose=false,extra=0){
 const w=13,h=11,pos=(x,y)=>transpose?x*h+y:y*w+x;
 const dry=[];
 for(let x=3;x<=10;x++)dry.push(pos(x,4));
 for(let y=1;y<=5;y++)for(let x=7;x<12;x++)dry.push(pos(x,y));
 dry.push(pos(3,5),pos(3,7),pos(4,7),pos(5,6),pos(5,7),pos(1,7),pos(7,7));
 const b={sills:[pos(4,5),pos(5,5),pos(6,5),pos(7,6),pos(8,6)],agents:[pos(9,4),pos(8,5)],crates:[pos(6,4),pos(7,4),pos(7,3),pos(8,3),pos(9,3)].slice(extra)};
 return room(transpose?h:w,transpose?w:h,b,t=>dry.includes(t),[pos(1,7),pos(7,7)]);
}

test('a material budget and two opposite grips are prerequisites for the proposed handover',()=>{
 const g=shape();
 const [hypothesis]=meetingPoints(g,g.base,rules);
 assert.equal(hypothesis.access.length,2);
 assert.equal(hypothesis.ports.length,3);
 assert.equal(hypothesis.state.crates.length+new Set(hypothesis.supply).size,g.base.crates.length);
 const short=shape(false,1);
 assert.equal([...meetingPoints(short,short.base,rules)].length,0);
 assert.equal([...meetingPoints(g,g.base,[pull,pull])].length,0);
 assert.equal([...meetingPoints(g,g.base,[{...push,chain:false},pull])].length,0);
 assert(!transport(g,g.base,rules,30,menu,new Set(),{expanded:0}));
 assert(!transport(g,g.base,rules,200,menu.slice(0,-1),new Set(),{expanded:0}));
 assert.equal(configuration('factoredindicationwithouttransportcut').noTransportCut,true);
});

test('reverse proposals on a small wet board agree with the independent forward relation',()=>{
 const g=room(4,3,{agents:[0,1]},i=>i!==6,[8,11]);
 const spec={order:[1,2,3,4],supply:[6],push:0,pull:1};
 let checked=0,consumed=0;
 for(const a of g.cells)for(const b of g.cells)for(const c of g.cells){
   const places=[a.i,b.i,c.i];
   if(places.includes(6)||new Set(places).size!==3)continue;
   for(const turn of [0,1])for(const d of [1,2,3,4,-1,-2]){
     const s={...g.base,turn,agents:[a.i,b.i],crates:[c.i]};
     const next=transition(g,s,d,rules);
     if(!next)continue;
     const previous=[...precursors(g,next,spec,rules)];
     assert(previous.some(([act,p])=>act===d&&identify(p)===identify(s)));
     for(const [act,p]of previous){
       const actual=transition(g,p,act,rules);
       assert(actual);assert.equal(identify(actual),identify(next));checked++;
     }
     if(next.bridges.length)consumed++;
   }
 }
 assert(checked>1000&&consumed>0);
});

test('a staggered supply can be sent around a bend in both orientations',()=>{
 for(const transpose of [false,true]){
   const g=shape(transpose);
   const original=identify(g.base),cost={expanded:0};
   const proposal=transport(g,g.base,rules,190,menu,new Set(),cost);
   assert(proposal&&proposal.path.length<=190);
   assert(proposal.chain.lead>0&&proposal.chain.lead<proposal.chain.handover);
   assert(proposal.chain.downstream>0&&cost.expanded<200000);
   let s=g.base;
   for(const {command,edge}of proposal.path){
     s=transition(g,s,command,rules);
     assert.equal(identify(s),identify(edge.state));
   }
   assert(wins(g,s));assert.equal(identify(g.base),original);
 }
});
