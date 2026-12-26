import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {parts} from '../../src/gsa/factors/facets.mjs';
import {terrain} from '../../src/gsa/factors/terrain.mjs';
import {indexWorld,transition,identify} from '../../src/gsa/factors/processes.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {layerSearch} from '../../src/gsa/factors/diverse-search.mjs';

function layout({standing=false,first=true,second=true}={}){
 const w=7,h=5;
 const board=Array.from({length:3*h},()=>Array(w*3).fill(2));
 function draw(p,str){
   const x=p%w*3,y=Math.floor(p/w)*3;
   for(const [i,b] of [...str].entries())board[y+Math.floor(i/3)][x+i%3]=+b;
 }
 draw(0,'444444444');
 draw(9,'262066262');
 draw(16,'878787878');
 if(standing)draw(17,'999999999');
 if(first)draw(25,'522052055');
 if(second)draw(26,'225250550');
 const scene=scan(board),m=tiles(scene,3,[0,0]);
 const {cells}=m;
 cells.forEach((c,i)=>{parts(c);c.i=i;c.corner=c.vertices[0]});
 const g=indexWorld(terrain({cells,m,options:[{ink:7,pieces:[]}],floor:2,
   dock:{sites:[cells[12]],hue:1},tones:[6],bodies:[cells[9]],inputs:[],
   signal:3,pressure:[],border:4}));
 return {scene,g};
}

test('a support already spanning the other material can move in the field',()=>{
 const {g,scene}=layout({standing:true});
 assert.deepEqual(g.base.bridges,[16]);
 assert.deepEqual(readOccupants(g,scene).state.bridges,[16]);
 const after=transition(g,g.base,4,[{area:1}]);
 assert.deepEqual(after.bridges,[17]);
 assert.deepEqual(g.base.bridges,[16]);
 assert.equal(g.water[16],1);
 assert.equal(g.water[17],1);
 assert.deepEqual(layout().g.base.bridges,[]);
});

test('a field projection cannot leave another participant suspended',()=>{
 const {g}=layout({standing:true});
 const start={...g.base,agents:[9,16],bridges:[]};
 assert.equal(transition(g,start,4,[{area:1},{}]),undefined);
 const supported={...start,bridges:[17]};
 const moved=transition(g,supported,4,[{area:1},{}]);
 assert.deepEqual(moved.agents,[10,17]);
 assert.notEqual(identify(supported),identify(moved));
 assert.deepEqual(supported.agents,[9,16]);
});

test('removing one face does not reverse the surviving reflection',()=>{
 const {g}=layout();
 assert.equal(g.reflectors.length,2);
 const r=readOccupants(g,layout({first:false}).scene);
 assert.equal(g.reflectors.length,2);
 assert.deepEqual(r.state.mirrors,[26]);
 assert.deepEqual(r.faces,[g.reflectors[1]]);
 assert.notEqual(r.faces[0].incline,g.reflectors[0].incline);
 const short={...g,reflectors:r.faces,catalog:g.reflectors};
 const restored=readOccupants(short,layout().scene);
 assert.deepEqual(restored.state.mirrors,g.base.mirrors);
 assert.deepEqual(restored.faces,g.reflectors);
});

test('one viable state per pattern survives a better-ranked duplicate',()=>{
 const graph={a:['b','c','d'],d:['e'],e:['z']};
 const actions=s=>[undefined,...(graph[s]??[])].map(t=>({command:t,project:()=>t?{state:t}:undefined}));
 const plan=(budget,width)=>layerSearch('a',actions,t=>t==='z',t=>t,
   t=>'bc'.includes(t)?'similar':t,t=>t==='d'?5:0,budget,15,width);
 assert.deepEqual(plan(3,2).path.map(x=>x.command),['d','e','z']);
 assert.equal(plan(2,2).path,undefined);
 assert.equal(plan(3,1).path,undefined);
});
