import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {vocabulary,labels,readChoice} from '../../src/gsa/factors/symbols.mjs';
import {cavities,sources,compile,read,propose} from '../../src/gsa/factors/topology.mjs';
import {matchCases} from '../../src/gsa/factors/cases.mjs';
import {influences,evidence,assign,learnScope,success} from '../../src/gsa/factors/interventions.mjs';
import {affected} from '../../src/gsa/pigment-graph.mjs';

const raster=(h,w)=>Array.from({length:h},()=>Array(w).fill(0));
function block(g,x,y,w,h,k){for(let i=y;i<y+h;i++)g[i].fill(k,x,x+w)}
test('cavities depend on paths to the exterior, not on the number of colours inside',()=>{
  const g=raster(12,20);
  block(g,2,2,14,7,4);
  block(g,3,3,5,4,6);block(g,5,3,2,4,7);block(g,11,4,1,1,0);
  let s=scan(g);
  assert.deepEqual(cavities(s,s.label([2,2])).map(a=>a.length).sort(),[1,3]);
  block(g,11,2,1,2,0);s=scan(g);
  assert.deepEqual(cavities(s,s.label([2,2])).map(a=>a.length),[3]);
});
test('several keys can separate the same labels while disagreeing on a new group',()=>{
  const row=(x,y,label)=>({fields:{a:Array(x).fill(2),b:Array(y).fill(3)},label});
  const classes=[row(0,3,0),row(1,2,10),row(2,1,8)];
  const z=matchCases(classes,[row(1,3),row(0,2),row(2,1)]);
  assert(z.conflicts>0);
  assert(!matchCases(classes,[row(8,9)]));
  const q=matchCases(classes,[row(2,8),row(1,8)]);
  assert.equal(q.conflicts,0);assert.deepEqual(q.claim.labels,[8,10]);
});
test('value identity and mere geometric uniqueness do not identify a selected member',()=>{
  const first={color:1,p:[6,4]},second={color:7,p:[4,4]};
  const words=vocabulary([first,second]);
  assert.deepEqual(words.labels,[7,1]);
  assert.equal(words.emphasis,undefined);
  assert.equal(vocabulary([first,{...second,color:1}]),undefined);
});
function fixture(){
  // Two disjoint supports and a separate column of controls.
  const a=raster(35,54);
  block(a,1,2,22,10,2);
  block(a,3,4,6,4,10);block(a,12,4,4,4,11);
  block(a,2,15,33,16,3);
  block(a,5,17,11,6,4);block(a,21,18,8,8,4);
  for(const [i,hue]of [10,11,14].entries()){
    block(a,43,3+9*i,6,7,i===2?7:5);
    block(a,44,4+9*i,4,5,hue);
  }
  return a;
}
test('an aspect ratio can supply the assignment even when every component has zero holes',()=>{
  const a=fixture(),s=scan(a);
  const words=labels(s).find(t=>t.emphasis===14);
  assert(words);assert.equal(readChoice(s,words.locations).emphasis,14);
  const links=sources(s);
  assert.equal(links.length,1);
  assert.equal(links[0].model.claim.left.field,'aspect');
  const spec=compile(links[0]);
  assert.deepEqual(spec.needs,[3,10,11]);
  const plans=[];propose(s,[6],{correspond:true},{tried:new Map()},plans);
  assert.equal(plans.length,1);assert.equal(plans[0].assignment.proof.path.length,4);
  const q=read(s,spec);assert.deepEqual(q.values,[3,4,4]);
  a[18][22]=9;
  assert.equal(read(scan(a),spec),undefined);
});
test('a contradictory display cannot be used to set a recipient',()=>{
  const a=fixture();
  block(a,12,4,6,4,11);
  assert.equal(sources(scan(a)).length,0);
});
const star=n=>({neighbors:[Array.from({length:n},(_,i)=>i+1),...Array.from({length:n},()=>[0])],
  needs:[5,...Array(n).fill(6)],alphabet:[3,5,6]});
test('a bridge can make a connected domain useful despite an intermediate extra action',()=>{
  const spec=star(6),history=evidence(),state={active:3,values:[8,3,3,3,3,3,3]};
  const task=assign(spec,state,history);
  assert(task.borrowed.length);
  assert.equal(task.path[0].value,3);
  assert(task.path.length<assign(spec,state,history,{noBridge:true}).path.length);
  const q={active:state.active,values:state.values.slice()};
  for(const step of task.path){
    if(step.select!=null){q.active=step.select;continue}
    assert.equal(q.active,step.value);
    const g=influences(spec.neighbors,q.values,spec.needs,step.variable);
    assert.deepEqual(g.predictions[task.form],step.mask);
    for(const j of step.mask)q.values[j]=q.active;
  }
  assert(success(spec.needs,q.values));
  assert.deepEqual(history.samples,[]);
});
test('a real effect can separate connectedness, local similarity and filtering',()=>{
  const spec=star(3),a=[3,3,3,3],b=[3,6,6,6];
  const forms=influences(spec.neighbors,a,spec.needs,1);
  const h=evidence();
  const record=learnScope(h,forms,1,a,b,'present');
  assert.deepEqual(record.kept,['filtered']);
  assert.deepEqual(record.changed,[1,2,3]);
  assert.deepEqual(influences(spec.neighbors,a,spec.needs,2).predictions.equivalent,[2]);
});
test('the historical connected-set definitions factor through the same operator',()=>{
  for(let n=1;n<=5;n++){
    const {neighbors,needs}=star(n),m={regions:neighbors.map(neighbors=>({neighbors})),need:needs};
    for(let mask=0;mask<2**(n+1);mask++){
      const values=needs.map((_,i)=>(mask>>i)&1);
      for(let seed=0;seed<=n;seed++){
        const {predictions}=influences(neighbors,values,needs,seed);
        for(const [k,rule] of [['filtered','filtered'],['equivalent','restricted'],['flood','connected']]){
          assert.deepEqual(predictions[k],affected(m,values,seed,rule));
        }
      }
    }
  }
});
test('traceable withdrawals leave the other channels enabled',()=>{
  const earlier=configuration('factoredexamples');
  assert(!earlier.correspond&&!earlier.nonTrivial);
  const x=configuration('factoredassignmentwithoutclosurebridges');
  assert(x.noClosure&&x.noBridge&&x.correspond&&x.interpret&&x.nonTrivial&&!x.noInterior);
});
