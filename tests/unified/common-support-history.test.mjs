import assert from 'node:assert/strict';
import test from 'node:test';
import {supportHistory,hypothesis} from '../../src/gsa/knowledge/common/support-history.mjs';
import {alternatives,distinguish} from '../../src/gsa/knowledge/common/material-reading.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter,explore} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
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
function interpretation(){
  const x=barrier(),g=geometry(x);
  g.floor=6;g.signal=4;g.border=1;
  g.cells=x.places.map(()=>({flat:true,center:6}));
  for(const t of g.gates){
    t.dir=0;t.key=2;
    g.cells[t.i]={center:2,flat:false,ends:[1,1,1,1]};
  }
  const state={...x.state,agents:[1],crates:[2]};
  const view={from:x.state,ways:[{state}]};
  const cells=structuredClone(g.cells);
  cells[3].ends.fill(g.signal);cells[8].center=g.floor;
  return {g,view,reading:{state,map:{cells}}};
}
test('two local readings predicted before the returned image can have different evidence',()=>{
  const {g,view,reading}=interpretation(),{cost}=context();
  assert.equal(distinguish(g,reading,view,cost),undefined);
  alternatives(g,view,cost);
  assert.deepEqual(view.material.map(t=>t.site),[3,8]);
  assert.deepEqual(distinguish(g,reading,view,cost).map(t=>t.observed),['surface','floor']);
  assert(g.barrier[3].submerged&&!g.barrier[8].submerged);
});
test('partial, occluded or withheld signs do not reclassify a barrier',()=>{
  const {g,view,reading}=interpretation(),{cost}=context();
  alternatives(g,view,cost);
  distinguish(g,reading,view,cost,{refuseReading:true});
  assert(!g.barrier[3].submerged);
  reading.map.cells[3].ends[1]=1;
  assert.equal(distinguish(g,reading,view,cost)[0].observed,'neither');
  reading.state.agents=[3];
  assert.deepEqual(distinguish(g,reading,view,cost).map(t=>t.site),[8]);
  assert(!g.barrier[3].submerged);
});
test('only a forecast realized with consumption on the visible substrate proposes a new association',()=>{
  const {g,view}=interpretation(),{cost}=context();
  g.tones=[3];g.water[2]=1;g.cells[2].center=5;
  const x={m:{g}},m=supportHistory();
  const actual={...view.from,crates:[],bridges:[2]};
  const report={actual};
  m.observe(x,{view},report,cost);
  assert(!report.supports);
  view.ways.push({state:actual});
  m.observe(x,{view},report,cost);
  assert.deepEqual(report.supports.map(t=>[t.site,t.key,t.source]),[[2,5,1]]);
  g.frame={};
  g.border=5;
  m.apply(x,cost);
  assert(!x.material);
  m.boundary();
  m.credit();
  m.apply(x,cost);
  assert(!x.material);
  const memo=new Map([[5,{key:5,count:1,signs:'[6,[3]]'}]]);
  g.cells[0]={flat:true,center:8};
  g.cells[1]={flat:true,center:4};
  assert.equal(hypothesis(g,memo,cost,{direct:true}),undefined);
  g.cells[0].center=4;
  g.tones=[7];
  assert.equal(hypothesis(g,memo,cost,{direct:true}),undefined);
  g.tones=[3];memo.get(5).disputed=true;
  assert.equal(hypothesis(g,memo,cost,{direct:true}),undefined);
});
test('an observed opening is only a prefix and cannot authorize a route on its own',()=>{
  const x=barrier();
  x.state.crates=[];x.laws=[[{}]];
  const g=geometry(x),ctx=context(),part=meter(ctx.cost,true);
  const also={accept:z=>z.agents.includes(2)};
  assert(part.open());
  assert.equal(explore(g,x,x.laws,ctx,part,{},()=>0,()=>false,'single',also),undefined);
  assert.equal(also.first.legs.length,2);
  const r=realize(imagine(x),context(),{services:true,interim:true});
  assert.equal(r.offers.length,0);
  assert(r.attempts[0].services.stages[0].provisional.used);
  assert.equal(r.attempts[0].services.resume.length,null);
});