import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {contrastGroups,apply} from '../../src/gsa/factors/cases.mjs';
import {answers,suggest} from '../../src/gsa/factors/examples.mjs';
import {togglePlan as historical} from '../../src/gsa/coupled-repair.mjs';
import {togglePlan,courses,evidence,learnScope,proposeInterventions} from '../../src/gsa/factors/interventions.mjs';
import {detail,offsets,hypotheses,interpret,restrictions,fits,extendDomain,granular} from '../../src/gsa/factors/insets.mjs';

const image=(h=37,w=43)=>Array.from({length:h},()=>Array(w).fill(0));
function paint(rows,x,y,w,h,c){
  for(let i=y;i<y+h;i++)rows[i].fill(c,x,x+w);
}
const transpose=rows=>rows[0].map((_,i)=>rows.map(r=>r[i]));
const double=rows=>rows.flatMap(r=>[0,1].map(()=>r.flatMap(t=>[t,t])));

test('the development branch uses one operator for old and new demands',()=>{
  assert.equal(historical,togglePlan);
  assert(!configuration('factoredcases').interpret);
  assert(configuration('factoredexamples').interpret);
  assert(!configuration('factoredexampleswithoutexamples').interpret);
  assert(!configuration('factoredexampleswithoutjoint').noCoupling);
  assert(configuration('factoredexampleswithoutcoupling').noCoupling);
  assert(configuration('factoredexampleswithoutconjunctionpersist').noPersist);
});

function examples(){
  const rows=image();
  const parts=[[7,[[1,2,1],[2,1,2],[3,2,3],[2,3,2]]],
    [8,[[3,2,1],[2,1,3],[1,2,3],[2,3,1]]]];
  for(const [j,[c,sets]] of parts.entries()){
    const start=j*17+2;
    paint(rows,start,1,15,13,c);
    for(const [k,xs]of sets.entries())for(const [i,t] of xs.entries())paint(rows,start+2+i*4,3+k*3,1,1,t);
    paint(rows,start,28,4,4,c);
  }
  for(const [i,k]of [3,1,3].entries())paint(rows,12+6*i,19,2,2,k);
  return rows;
}
test('an unfamiliar dialogue is recovered under a change of axis, scale or palette',()=>{
  const raster=examples();
  for(const [rows,expected]of [[raster,7],[double(transpose(raster)),7],[raster.map(r=>r.map(k=>15-k)),8]]){
    const s=scan(rows),plans=[];
    suggest(s,[6],{interpret:true},{tried:new Map()},plans);
    assert.equal(plans.length,1);
    const claim=plans[0].classification;
    assert.equal(claim.identifier,expected);
    assert.equal(apply(claim.claim.program,claim.query.fields),expected);
    for(const entry of claim.examples)assert.equal(apply(claim.claim.program,entry.fields),entry.label);
    assert.equal(answers(s).length>0,true);
  }
});
test('discard an entire disputed context when testing independence',()=>{
  const v=(k,a,label)=>({k,label,fields:{items:[a]}});
  const c=[v('a',0,true),v('b',1,false),v('c',1,false),v('d',0,false),v('d',0,true)];
  assert.equal(contrastGroups(c,x=>x.k).length,0);
  const [answer]=contrastGroups([...c,v('e',0,true)],x=>x.k);
  assert.equal(answer.omit,'d');
  assert.equal(answer.training,4);
  assert.deepEqual(answer.errors,[3]);
});
test('inset sampling uses every boundary and commutes with homogeneous scaling',()=>{
  const a=image(7,10);paint(a,1,1,4,4,7);paint(a,5,3,2,2,1);
  const d=detail(scan(a),[1,1,6,4]),t=detail(scan(double(a)),[2,2,13,9]);
  assert.equal(d.scale,2);assert.equal(t.scale,4);
  assert.deepEqual(t.tokens,d.tokens);
  assert.equal(detail(scan(a),[0,0,10,2]),undefined);
  a[2][2]=8;
  assert.equal(detail(scan(a),[1,1,6,4]).scale,1);
});

function lattice(){
  const grid={carriers:new Map(),miniatures:[]};
  grid.get=([x,y],[dx=0,dy=0]=[])=>grid.carriers.get(key([x+dx,y+dy]));
  for(const [j,word] of ['xxxxz','yxxzx','yxyzx','xzyxy'].entries()){
    // Mix several asymmetric words on a line. The centre denotes
    // the reference. Its colour changes independently between cases.
    const base=j+3,tokens=[...word].map(v=>v==='x'?13:14);
    tokens[2]=base;
    const x={origin:[0,j],base,bbox:[0,j,4,j],tokens,a:5,b:1};
    grid.miniatures.push(x);
    for(const t of offsets(x)){
      let actual=t.token===13?base:11;
      if(j===3&&t.delta[0]===1)actual=actual===11?base:11;
      const i=t.delta[0];
      grid.carriers.set(key([i,j]),{base:actual,d:{bbox:[i,j,i,j]}});
    }
  }
  return grid;
}
test('a held-out line uses the relation learned in other contexts',()=>{
  const grid=lattice(),h=hypotheses(grid);
  assert(h.length);
  const z=interpret(grid);
  assert(z);
  assert.equal(z.model.errors.length,1);
  assert.equal(z.model.included,3);
  assert.equal(z.goals.length,16);
  grid.miniatures=grid.miniatures.slice(-1);
  assert(!interpret(grid));
  assert(interpret(grid,{},z.model).transferred);
  assert(!interpret(grid,{noInherit:true},z.model));
  grid.miniatures[0].tokens[0]=99;
  assert(!interpret(grid,{},z.model));
});
test('overlapping requirements are intersected and a contradiction cancels the explanation',()=>{
  const v=base=>({site:[1,2,3,4],base});
  assert.equal(restrictions([v(1),v(1)],[true,false]),undefined);
  assert.equal(restrictions([v(1),v(2)],[true,true]),undefined);
  const [only]=restrictions([v(1),v(2),v(5)],[false,true,false]);
  assert(fits(only,2));assert(!fits(only,1));assert(!fits(only,4));
  const [negative]=restrictions([v(3),v(6)],[false,false]);
  assert(fits(negative,8));assert(!fits(negative,3));
});
test('an ambiguous palette cannot prescribe a new value',()=>{
  let a=image();
  const run=(v,colors)=>colors.forEach((t,i)=>paint(a,i*2+1,v,2,3,t));
  run(2,[1,8,7]);
  assert.deepEqual(extendDomain(scan(a),[1,7],[]).colors,[1,8,7]);
  run(7,[7,6,1]);
  assert.deepEqual(extendDomain(scan(a),[1,7],[]).colors,[1,7]);
  assert.deepEqual(extendDomain(scan(a),[1,7],[[0,6,8,11]]).colors,[1,8,7]);
});
test('a split surface has to be supported on every side',()=>{
  const a=image();
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)paint(a,2+8*i,3+8*j,5,5,5);
  for(const x of [11,13])paint(a,x,11,1,5,6);
  const s=scan(a),groups=granular(s);
  const g=groups.find(z=>z.step.join()==='8,8');
  assert(g);
  assert(g.get([10,11]).split);
  assert(!granular(s,{noSplit:true}).find(z=>z.step.join()==='8,8')?.get([10,11]));
});
const signal=(i,linked)=>({variable:i,origin:i,sign:'offset',linked});
test('a boundary action can support several explanations and a subsequent result separates them',()=>{
  const h=evidence(),signals=[signal(0,[]),signal(1,[0]),signal(2,[1])],a=courses(signals);
  const first=learnScope(h,a[0],0,[3,3,3],[9,3,3],1);
  assert.deepEqual(first.kept,['direct','union']);
  const next=learnScope(h,a[1],1,[9,3,3],[9,9,3],2);
  assert.deepEqual(next.kept,['direct']);
  const study=proposeInterventions([9,9,3],[[9],[9],[9]],signals,h);
  assert.deepEqual(study.scope,[2]);
  assert.deepEqual(study.prediction,[9,9,9]);
  assert.equal(h.samples.length,2);
});
test('a temporary degradation can be required to satisfy a binary system',()=>{
  const signals=[signal(0,[1,2]),signal(1,[]),signal(2,[])];
  const z=proposeInterventions([0,0,0],[[1],[0],[0]],signals,evidence());
  assert.deepEqual(z.path,[0,1,2]);
  assert.deepEqual(z.prediction,[1,1,1]);
  assert.equal(z.basis.rank,3);
  assert.equal(proposeInterventions([0,0,0],[[1],[0],[0]],signals,evidence(),{noCoupling:true}),undefined);
});
