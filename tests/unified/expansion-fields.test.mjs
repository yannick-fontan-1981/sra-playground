import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {reviewModels,substitutions,divergence} from '../../src/gsa/factors/widen.mjs';
import {projectMotion,complete,keyOf} from '../../src/gsa/factors/motion-field.mjs';
import {fieldRoute,reopenField,predictedSurface,compareFields,FieldStudy,preflight} from '../../src/gsa/factors/field-study.mjs';

const piece=(i,type=3)=>({i,type});
function surface(w,h,objects,hazards=[]){
  const start={objects,hazards,force:0,held:true};
  return {w,h,start,ground:0,values:Array(w*h).fill(0),goals:Array.from({length:w*h},()=>[]),
    walls:new Set(),paint:new Map(),sides:[null,1,2,3,4],pockets:[],scale:1,x:0,y:0};
}
const project=(g,law,inputs,start=g.start)=>inputs.reduce((s,d)=>s&&projectMotion(g,s,d,law),start);
const predictions=(g,law,sequence)=>{
  let state=g.start;
  return sequence.map(input=>{
    state=projectMotion(g,state,input,law);
    return {input,values:predictedSurface(g,state),credit:complete(g,state)};
  });
};
const menu=[1,2,3,4,5];
const released={release:false,autonomous:false,wrap:false,settle:false,transmit:false,retain:false};
const program=(g,law=released)=>({state:g.start,law,support:0});
const crossing=()=>surface(3,3,[piece(0),piece(7)]);
const hazard=(x,y,dx,dy)=>({x,y,w:1,h:1,dx,dy,offsetX:0,offsetY:0,color:6,ink:6});
const choice=(g,law,inputs)=>inputs.map(d=>project(g,law,[d])?.objects.map(t=>t.i));
const reuse=(g,law,sequence,base=released)=>reopenField(g,[program(g,base)],menu,predictions(g,law,sequence));

test('the field extension can be disabled without altering any prior',()=>{
  const adaptive=configuration('factoredadaptive');
  const expanded=configuration('factoredexpanded');
  assert.deepEqual(expanded,{...adaptive,cellField:{...adaptive.cellField,expand:true}});
  assert.deepEqual(configuration('factoredexpandedwithoutdynamicfields'),adaptive);
});
test('enumeration is local, budgeted, reversible and rejects a witness that only fits the final return',()=>{
  const axes=[{key:'stride',values:[1,2]},{key:'sign',values:[1,-1]}];
  assert.equal([...substitutions(axes)].length,8);
  const seeds=[{stride:0,sign:1}];
  const request={seeds,alternatives:()=>axes,initial:()=>0,history:[{input:2,want:-4},{input:-2,want:0}],
    transition:(s,d,m)=>s+d*m.stride*m.sign,compare:(s,t)=>s===t.want};
  const check=reviewModels(request);
  assert.deepEqual(check.accepted.map(t=>t.model),[{stride:2,sign:-1}]);
  assert.deepEqual(seeds,[{stride:0,sign:1}]);
  assert(reviewModels({...request,work:1}).stats.cut);
  assert.equal(reviewModels({...request,depth:1}).accepted.length,0);
  assert.equal(reviewModels({...request,compare:()=>undefined}).accepted[0].observed,0);
});

test('W005 M · directed seams may apply to one side only',()=>{
  const g=crossing();
  assert.deepEqual(choice(g,{wrap:[3]},[1,3]),[[0,4],[2,6]]);
  assert.deepEqual(choice(g,{wrap:true},[1,3]),[[6,4],[2,6]]);
  assert.deepEqual(choice(g,{wrap:false},[1,3]),[[0,4],[0,6]]);
});
test('W005 P · a crossing, a refusal and missing feedback have distinct consequences',()=>{
  const g=crossing(),law={wrap:[3]};
  const {programs,stats}=reuse(g,law,[3,4,1]);
  assert(stats.refuted>0);assert(programs.length);
  assert(programs.every(p=>String(p.law.wrap)==='3'));
  const first=divergence(0,1,[1,0],(v,d)=>d?v:undefined,()=>undefined);
  assert.deepEqual(first,{unknown:true,index:0});
});
test('W006 M · a shared command can advance one clock and leave another behind',()=>{
  const g=surface(5,3,[piece(10)],[hazard(0,0,1,0),hazard(0,1,1,0)]);
  const law={autonomous:true,clocks:[{},{period:2}]};
  assert.deepEqual(project(g,law,[5]).hazards.map(t=>t.x),[1,0]);
  assert.deepEqual(project(g,law,[5,5]).hazards.map(t=>t.x),[2,1]);
  assert.notEqual(keyOf({...g.start,phases:[0,0]}),keyOf({...g.start,phases:[0,1]}));
});
test('W006 P · insert safe waits until the predicted passage clears',()=>{
  const g=surface(3,3,[piece(0)],[hazard(1,1,0,-1)]);
  g.goals[2]=[3];
  const law={autonomous:true,clocks:[{period:2,phase:1}],wait:true};
  assert(!project(g,law,[4]));assert(!project(g,law,[5,4]));
  const route=fieldRoute(g,program(g,law),[4,5],4);
  assert.deepEqual(route.path.map(t=>t.command),[5,5,4,4]);
  assert(!fieldRoute(g,program(g,law),[4,5],3).path);
});
test('W007 M · the first encounter, last encounter and exchange differ',()=>{
  const g=surface(5,1,[piece(2)]);g.paint=new Map([[1,7],[3,8]]);
  const law={transmit:true},path=[3,4,4];
  assert.equal(project(g,law,path).objects[0].type,8);
  assert.equal(project(g,{...law,transfer:'first'},path).objects[0].type,7);
  const changed=project(g,{...law,transfer:'trade'},path);
  assert.deepEqual(changed.material,{1:3,3:7});
  assert.equal(g.paint.get(1),7);
});
test('W007 P · a reverse ordering distinguishes an irreversible prerequisite',()=>{
  const g=surface(5,1,[piece(2)]);g.paint=new Map([[1,7],[3,8]]);
  const base={...released,transmit:true},first={...base,transfer:'first'};
  const trace=[3,4,4];
  assert.equal(project(g,first,[4,3,3]).objects[0].type,8);
  const {programs}=reuse(g,first,trace,base);
  assert(programs.length);assert(programs.every(p=>p.law.transfer==='first'));
  g.goals[4]=[7];
  assert.equal(compareFields(g,programs,[3,4],1).chosen.path[0].command,4);
});
test('W008 M · permanent, instantaneous and expiring obligations have different identities',()=>{
  const g=surface(6,1,[piece(0),piece(2)]);g.goals[1]=[3];g.goals[5]=[3];
  const hold=span=>({retention:{unit:'actor',span}});
  assert(!complete(g,project(g,{},[4,4,4])));
  assert(!complete(g,project(g,hold(2),[4,4,4])));
  assert(complete(g,project(g,hold(3),[4,4,4])));
  assert(complete(g,project(g,hold(-1),[4,4,4])));
  assert.notEqual(keyOf(project(g,hold(2),[4])),keyOf(project(g,hold(-1),[4])));
});
test('W008 P · retention candidates can restore an otherwise unreachable outcome',()=>{
  const g=surface(6,1,[piece(0),piece(2)]);g.goals[1]=[3];g.goals[5]=[3];
  const study=new FieldStudy({expand:true});
  Object.assign(study,{g,checked:true,menu:[4],programs:[program(g)]});
  const attempt=study.propose(null,[4],3);
  assert.equal(attempt.proof.revision.cause,'no-route');
  assert.equal(attempt.proof.remaining,3);
  assert.equal(attempt.proof.revision.comparison.paths,1);
  assert(attempt.proof.revision.comparison.success>0);
  assert.equal(study.counts.offered,1);
});
test('W057 M · occupancy distinguishes initial, released and jointly vacated sites',()=>{
  const g=surface(3,1,[piece(0),piece(1)]);
  assert.deepEqual(choice(g,{vacancy:'initial'},[4]),[[0,2]]);
  assert.deepEqual(choice(g,{vacancy:'released'},[4]),[[1,2]]);
  g.start.objects.push(piece(2));
  assert.deepEqual(choice(g,{vacancy:'released',wrap:true},[4]),[[0,1,2]]);
  assert.deepEqual(choice(g,{vacancy:'joint',wrap:true},[4]),[[1,2,0]]);
});
test('W057 P · recover a joint vacancy law after a coloured cyclic permutation',()=>{
  const g=surface(3,1,[piece(0),piece(1,4),piece(2,5)]);
  const law={...released,wrap:true};
  const {programs,stats}=reuse(g,{...law,vacancy:'joint'},[3,4],law);
  assert(stats.refuted);assert(programs.length);
  assert(programs.every(p=>p.law.vacancy==='joint'));
  assert(programs.every(p=>p.observed===2));
});
test('W058 M · acquired adhesion may be selective, even on equal types of sites',()=>{
  const g=surface(5,2,[piece(1),piece(6,5)]);
  g.goals[1]=[3];g.goals[6]=[5];
  const p=choice(g,{retain:true,adhesion:3},[4]);
  const q=choice(g,{retain:true,adhesion:5},[4]);
  assert.deepEqual(p,[[1,7]]);assert.deepEqual(q,[[2,6]]);
});
test('W058 P · reopen only laws retaining the observed obstruction and free corridor',()=>{
  const g=surface(5,2,[piece(1),piece(6,5)]);g.goals[1]=[3];g.goals[6]=[5];
  const base={...released,retain:true};
  const a=reuse(g,{...base,adhesion:3},[4],base);
  const b=reuse(g,{...base,adhesion:5},[4],base);
  assert(a.programs.length&&b.programs.length);
  assert(a.programs.every(p=>p.law.adhesion===3));
  assert(b.programs.every(p=>p.law.adhesion===5));
  assert.notEqual(keyOf(a.programs[0].state),keyOf(b.programs[0].state));
});
test('W059 M · inverse gestures cancel only the commanded part of a multi-rate process',()=>{
  const g=surface(6,2,[piece(8)],[hazard(0,0,1,0)]);
  const law={autonomous:true,clocks:[{period:2}]};
  const active=project(g,law,[3,4]),frozen=project(g,{},[3,4]);
  assert.deepEqual(active.objects,frozen.objects);
  assert.equal(active.hazards[0].x-frozen.hazards[0].x,1);
});
test('W059 P · a verified cycle refutes incompatible clock periods',()=>{
  const g=surface(6,2,[piece(8)],[hazard(0,0,1,0)]);
  const base={...released,autonomous:true};
  const {programs}=reuse(g,{...base,clocks:[{period:2}]},[3,4,3,4],base);
  assert(programs.length);
  assert(programs.every(p=>p.law.clocks[0].period===2&&p.law.clocks[0].phase===0));
});
test('W060 M · a replacement can renew a place without keeping the original holder',()=>{
  const g=surface(6,1,[piece(1),piece(3)]);g.goals[2]=[3];
  const rule=unit=>({retention:{unit,span:3}});
  const q=project(g,rule('site'),[4,3,3]);
  assert.deepEqual(q.claims,[[2,3]]);
  assert.deepEqual(project(g,rule('actor'),[4,3,3]).claims,[[0,1],[1,3]]);
  assert(!complete(g,q));
});
test('W060 P · a later credit separates continuity of site from identity',()=>{
  const g=surface(6,1,[piece(1),piece(3)]);g.goals[2]=[3];
  const {programs}=reuse(g,{retention:{unit:'actor',span:3}},[4,3,3]);
  assert(programs.length);
  assert(programs.every(p=>p.law.retention.unit==='actor'&&complete(g,p.state)));
  assert(!programs.some(p=>p.law.retention.span===2));
});

test('a robust path may take longer but must preserve the incumbent and fit the allowance',()=>{
  const g=surface(3,3,[piece(0)]);g.goals[5]=[3];
  const p=program(g,{...released,wrap:true});
  p.path=fieldRoute(g,p,menu,17).path;
  const r=preflight(g,p,menu,17,[]);
  assert.deepEqual(r.proof.old,[2,3]);assert.equal(r.proof.agreed,3);
  assert.equal(r.proof.instead,7);assert.deepEqual(r.path.map(t=>t.command),[2,4,4]);
  assert(complete(g,r.path.at(-1).edge.state));
  assert(!preflight(g,p,menu,2,[]).path);
  assert(!preflight(g,p,menu,2,[],{},0));
});
