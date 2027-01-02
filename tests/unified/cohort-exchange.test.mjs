import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {partition} from '../../src/gsa/knowledge/common/translated-grounds.mjs';
import {difference,registers} from '../../src/gsa/knowledge/common/external-registers.mjs';
import {interactions,advance,outcome,paths} from '../../src/gsa/knowledge/common/oriented-interactions.mjs';
import {applyChange} from '../../src/gsa/knowledge/common/contact-transitions.mjs';
import {solve} from '../../src/gsa/knowledge/common/diminishing-plans.mjs';
import {derive,asset} from '../../scripts/unified/transmission/cohort-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/cohorts.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

test('translations can induce two, three or more superposed grids',()=>{
  const cells=Array.from({length:60},(_,i)=>[i%10+8,Math.floor(i/10)-3]);
  for(const area of [2,3,4,5]){
    const basis=[[area,0],[1,1]];
    const classes=partition(cells,basis,room().g);
    assert.equal(classes.length,area);
    for(const {origin:[i,j],points} of classes)
      assert(points.every(([x,y])=>(x-y-i+j)%area===0));
  }
  assert(!partition([...cells,cells[3]],[[1,0],[0,1]],room().g));
  assert(!partition(cells,[[1,0],[0,1]],room({edges:1}).g));
});

test('a uniform attribute does not prescribe multiplicity and a single mark does',()=>{
  assert.equal(difference({uniform:4},[4,4]),0);
  assert.equal(difference({exact:[4]},[4,4]),1);
  assert.equal(difference({exact:[3,1,1]},[1,3,1]),0);
  assert.equal(difference({exact:[3,1,1]},[3,3,1]),2);
  const frame=data=>scan(data.map(s=>[...s].map(Number)));
  const rows=['000000000000000000000','011111111100000000000',
    '013000000100404030000','013000000100404030000',
    '011111111100000000000','000000000000000000000',
    '000000000000000000000','000000000000000000000'];
  assert.deepEqual(registers(frame(rows),room().g).map(v=>v.target),[{exact:[3]}]);
  const other=rows.map(s=>s.replace('130000001','133333331'));
  const transposed=Array.from(other[0],(_,i)=>other.map(r=>r[i]).join(''));
  assert.deepEqual(registers(frame(transposed),room().g).map(v=>v.target),[{uniform:3}]);
  assert.equal(registers(frame(rows.map(s=>s.replace('40403','40430'))),room().g).length,0);
});

function board(units,extra={}){
  const sites=Array.from({length:8},(_,i)=>[8-2*i,11+i]);
  const x={sites,lookup:new Map(sites.map((p,k)=>[p.join(','),k])),
    sources:[],pairs:[],...extra};
  const s={active:-1,units:units.map(v=>({color:8,...v}))};
  const routes=paths(x,[[-2,1]],room().g);
  return {x,s,routes};
}

test('an available return depends on the phase of consumption and capacity',()=>{
  const p={reach:'local',substitute:true,acquire:true};
  for(const capacity of [1,2,3]){
    const {x,s,routes}=board([{site:0},{site:1,capacity}],{pairs:[[1,2]]});
    const a=interactions(routes,s,outcome(x,p),()=>true);
    assert.equal(a.length,capacity===1?1:0);
    if(a.length){
      assert.equal(a[0].spot,2);
      assert.equal(advance(s,a[0]).active,1);
    }
  }
  assert.deepEqual(applyChange(1,2,'erode'),{site:1,size:1});
  assert.deepEqual(applyChange(1,1,'erode'),{site:-1,size:0});
  assert.deepEqual(applyChange(5,2,'displace',1,()=>true),{site:5,size:2});
  assert.deepEqual(applyChange(5,2,'displace',1,()=>false,()=>true),{site:-1,size:0});
});

test('selection, passage and resettlement can refer to three different places',()=>{
  const {x,s,routes}=board([{site:0},{site:1}],{pairs:[[2,5]],sources:[{site:5,c:3}]});
  const rules=outcome(x,{reach:'local',substitute:true,acquire:true});
  const variant={rules,routes},goal={exact:[3]};
  const {cost}=room();
  const witness=solve(variant,s,goal,cost,2);
  assert.equal(witness.best.price,2);
  assert.deepEqual(advance(s,witness.best.steps[0]).units,[{site:5,color:3}]);
  assert.equal(cost.report().spent.search,witness.stats.opened);
  assert(!solve(variant,s,goal,room().cost,1).best);
  assert(!solve({...variant,rules:outcome(x,{reach:'local',acquire:true})},s,goal,room().cost,2).best);
  assert.equal(solve(variant,{...s,active:0},goal,room().cost,1).best.price,1);
  assert(solve(variant,s,goal,room({search:0}).cost,2).stats.cut);
});

test('examiner provenance, new lessons and isolated room controls are separate',()=>{
  const data=read(asset);
  const {lessons,result}=derive(data.sources);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(result,data.result);
  assert.deepEqual(contrast.neither.lessons,contrast.previous.lessons);
  assert.deepEqual(paired.active,paired.restart);
  assert.equal(paired.empty.lessons.length,0);
  assert(!JSON.stringify(lessons).includes('DAME'));
  assert.equal(lessons.length,contrast.previous.lessons.length+3);
});

test('a missing common premise costs no alternative partition branches',async()=>{
  const {grounds}=await import('../../src/gsa/knowledge/common/translated-grounds.mjs');
  const {locate}=await import('../../src/gsa/knowledge/common/cohort-surfaces.mjs');
  const rows=Array.from({length:36},(_,y)=>Array.from({length:42},(_,x)=>
    x>=4&&x<36&&y>=3&&y<33&&(Math.floor((x-4)/4)+Math.floor((y-3)/5))%2?4:1));
  const scene=scan(rows),before=room(),after=room();
  assert(grounds(scene,before.g).length);
  assert(before.cost.available<after.cost.available);
  const left=after.cost.available;
  assert.equal(locate(scene,[6],after.g),undefined);
  assert.equal(after.cost.available,left);
  assert(after.cost.report().spent.edges>0);
});
