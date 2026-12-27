import assert from 'node:assert/strict';
import test from 'node:test';
import {indexWorld,configure,identify,transition,wins,closed} from '../../src/gsa/factors/processes.mjs';
import {commitments,deliveryExchange} from '../../src/gsa/factors/delivery-exchange.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

// Two separated rooms, two bodies, two loads, no mirror. A remote
// exchange and a short-range field can jointly keep the exit open.
function yard(vertical=false){
 const w=vertical?7:10,h=vertical?10:7;
 const pos=(x,y)=>vertical?x*w+y:y*w+x;
 const directions=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
 const cells=Array.from({length:w*h},(_,i)=>({i,p:[i%w,Math.floor(i/w)]}));
 const step=directions.map(([x,y])=>cells.map(({p:[a,b]})=>
   a+x<0||a+x>=w||b+y<0||b+y>=h?-1:(b+y)*w+a+x));
 const wall=cells.map(({p:[x,y]})=>x===0||x===w-1||y===0||y===h-1);
 const water=cells.map(({p:[x,y]})=>(vertical?y:x)===5);
 const plates=[pos(7,3),pos(3,4)],gate={i:pos(6,1),open:false};
 const base={agents:[pos(3,3),pos(2,3)],turn:0,crates:[pos(7,3),pos(7,1)],mirrors:[],threats:[],bridges:[]};
 const g=indexWorld({w,h,count:w*h,cells,step,base,wall,water,sites:[pos(2,4),gate.i],gates:[gate],
   conditions:[{plates,linked:[gate]}],reflectors:[]});
 configure(g,base,{op:'all'});
 return g;
}

const rules=[{permute:true},{area:1}],menu=[1,2,3,4,6];
const plan=(g,left=12,laws=rules,controls=menu,avoid=new Set())=>
 deliveryExchange(g,g.base,laws,left,controls,avoid,{expanded:0});

test('a terminal conjunction must reserve distinct passive occupants',()=>{
 const g=yard();
 assert.deepEqual([...commitments(g,g.base)],[g.conditions[0].plates]);
 configure(g,g.base,{op:'some'});
 assert.equal([...commitments(g,g.base)].length,0);
 configure(g,g.base,{op:'all'});
 g.gates[0].reversed=true;
 assert.equal([...commitments(g,g.base)].length,0);
 g.gates[0].reversed=false;
 assert.equal([...commitments(g,{...g.base,crates:g.base.crates.slice(1)})].length,0);
 assert.equal(configuration('factoredindicationwithoutrelayexchange').noRelayExchange,true);
 assert.equal(configuration('factoredindicationwithoutrelayexchange').noAllocation,false);
});

test('a relay across a gap closes both duties and admits a separate arrival',()=>{
 for(const vertical of [false,true]){
   const g=yard(vertical),before=identify(g.base),answer=plan(g,6);
   assert(answer);
   const {path,chain}=answer;
   assert.equal(identify(g.base),before);
   assert.equal(path.length,6);
   assert(chain.exchange<chain.split&&chain.split<chain.held&&chain.held<path.length);
   let s=g.base;
   assert(closed(s,g.gates[0]));
   for(const [j,{command,edge}]of path.entries()){
     s=transition(g,s,command,rules);
     assert.deepEqual(s,edge.state);
     if(j+1===chain.exchange){
       assert(s.crates.includes(chain.to));
       assert.equal(s.agents[chain.shift],chain.exportFrom);
     }
     if(j+1>=chain.held){
       assert(chain.plates.every(i=>s.crates.includes(i)));
       assert(!closed(s,g.gates[0]));
     }
     assert.equal(wins(g,s),j===path.length-1);
   }
   assert(!plan(g,5));
   assert(!plan(g,6,rules,menu,new Set([path[0].command])));
 }
});

test('missing field, exchange, selection or controls cannot be supplied by the planner',()=>{
 const g=yard();
 assert(!plan(g,12,[rules[0],{}]));
 assert(!plan(g,12,[{},rules[1]]));
 assert(!plan(g,12,rules,[1,2,3,4]));
 assert(!plan(g,12,rules,[1,2,3,6]));
 assert(!plan(g,0));
});
