import assert from 'node:assert/strict';
import test from 'node:test';
import {dependencies,landing} from '../../src/gsa/knowledge/common/crossing-realization.mjs';
import {inspectSupport} from '../../src/gsa/knowledge/common/covered-support.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize,surfaceGraph} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
const base=(w,n,sites=[n-1])=>({
  relation:'mobility',places:Array.from({length:n},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
  marks:sites.map(site=>({site,role:'agent',layer:null})),
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]]
});

const context=(direct=false,budget={})=>({cost:measure({...initialEffort(),...budget},{direct}),memo:{},
  menu:[1,2,3,4,5,6],remaining:40});


const gate=i=>({i,dir:1,reversed:false,open:false,submerged:false,layered:false});
function barrier(){
  const x=base(5,10);
  x.pool.gates=[gate(3),gate(8)];
  x.pool.conditions=[{gates:[3,8],plates:[2],op:'all'}];
  x.pool.encountered=[];
  x.state.crates=[1];
  x.laws=[[{axial:true,from:[1,0],to:[2,0],translation:true,permute:false}]];
  return x;
}
function imagine(x){
  const {book,requests}=agenda({frame:[[0]],menu:[1,2,3,4],remaining:15},[x]);
  return requests.map(t=>resolve(book,t));
}
// An original rectangle. Moving a reflector a single square brings
// a remote receiving site into range across a strip of unsupported ground.
function geometryProblem(w=6,reverse=false){
  const h=w-1,n=w*h;
  const point=(x,y)=>w*y+(reverse?w-1-x:x);
  const x=base(w,n,[point(w-1,h-1)]);
  for(let y=0;y<h;y++){
    for(let i=3;i<w-1;i++)x.pool.water.push(point(i,y));
    if(y<h-1)x.pool.walls.push(point(w-1,y));
  }
  x.pool.walls.push(point(1,h-2));
  x.state.agents=[point(0,h-1)];
  x.state.mirrors=[point(1,h-1)];
  x.pool.reflectors=[{incline:reverse?-1:1,directions:[1,reverse?3:4]}];
  x.laws=[[{axial:true,from:[1,0],to:[2,0],translation:true,permute:false}]];
  return {x,point,h};
}
test('remote means inferred by geometric inversion relocate with the public configuration',()=>{
  for(const w of [6,7,8,9,10])for(const reversed of [false,true]){
    const {x,point,h}=geometryProblem(w,reversed),g=geometry(x);
    const ctx=context(),ends=x.marks.map(t=>t.site);
    assert.equal(landing(g,x.state,ends,meter(ctx.cost),{fixedOptics:true}),undefined);
    const r=realize(imagine(x),ctx,{transport:true,arrays:true}),a=r.attempts[0].transport;
    assert.deepEqual([a.relation.at,a.relation.from,a.relation.to],[point(2,h-1),point(2,1),ends[0]]);
    assert.deepEqual(a.phases.map(p=>p.kind),['position','realize']);
    assert.equal(r.offers[0].steps[0].d,reversed?3:4);
    assert.equal(r.offers[0].steps.at(-1).d,5);
    assert.deepEqual(r.offers[0].ending.agents,ends);
    const without=realize(imagine(x),context(),{transport:true,noExchange:true});
    assert(!without.offers.length);
    const brief=context();brief.remaining=2;
    assert(!realize(imagine(x),brief,{transport:true}).offers.length);
  }
});
test('only a passage that separates a participant from the proposed means demands a new bearer',()=>{
  const x=base(5,5);
  x.pool.gates=[{...gate(2),submerged:true}];
  x.pool.conditions=[{gates:[2],plates:[0],op:'all'}];
  const g=geometry(x),q=()=>dependencies(g,x.state,4,meter(context().cost));
  assert.deepEqual(q(),[{holes:[2],plates:[0],side:[0]}]);
  x.state.bridges=[2];assert.deepEqual(q(),[]);
  x.state.bridges=[];x.state.agents=[3];assert.deepEqual(q(),[]);
  x.state.agents=[0];g.conditions[0].plates=[3];assert.deepEqual(q(),[]);
});
test('typed geometry checks preserve every changing field, including size and surface type',()=>{
  const x=barrier(),memo={},ctx=context(),l=meter(ctx.cost);
  const request=(v=x,options={arrays:true})=>surfaceGraph(v,memo,l,options);
  const fixed=request();
  assert.equal(request(structuredClone(x)),fixed);
  const alt=structuredClone(x);alt.pool.encountered=[2];
  assert.equal(request(alt),fixed);
  for(const mutate of [
    t=>t.walls=[4],t=>t.water=[6],t=>t.gates[0].dir=0,t=>t.gates[0].open=true,
    t=>t.gates[0].reversed=true,t=>t.gates[0].submerged=true,t=>t.gates[0].layered=true,
    t=>t.conditions[0].op='constant',t=>t.conditions[0].plates=[3],
    t=>t.conditions[0].gates=[8],t=>t.simultaneous=true,t=>t.disproved=['x'],
    t=>t.reflectors=[{incline:1,directions:[1,2]}]]){
    const other=structuredClone(x),first=request();mutate(other.pool);
    assert.notEqual(request(other),first);
  }
  const ref=request(x,{});assert.notEqual(request(),ref);
});
test('hidden supports are provisional and expire on the next unobscured contradiction',()=>{
  const s=base(4,4).state;
  const before={...s,bridges:[2]},after={...before,crates:[2]};
  const raw={...after,bridges:[]},observed={state:structuredClone(raw)};
  const sole={from:before,ways:[{state:after}]},x={};
  const {cost}=context();
  const disputed=inspectSupport(x,observed,{...sole,ways:[...sole.ways,{state:raw}]},cost);
  assert(!disputed[0].unanimous&&!disputed[0].used);
  assert(!observed.state.bridges.length);
  assert(inspectSupport(x,observed,sole,cost)[0].used);
  assert.deepEqual(observed.state.bridges,[2]);
  assert.equal(inspectSupport(x,{state:s},{from:after,ways:[{state:s}]},cost)[0].observation,'refuted');
  assert.equal(x.unread.size,0);
  const altered={state:{...raw,agents:[1]}};
  assert(!inspectSupport(x,altered,sole,cost));
  assert(!altered.state.bridges.length);
});