import test from 'node:test';
import assert from 'node:assert/strict';
import {togglePlan} from '../../src/gsa/factors/interventions.mjs';
import {assessDetour,repeatTest} from '../../src/gsa/factors/scope-study.mjs';
import {phasePartitions} from '../../src/gsa/factors/phase-classes.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {offer,reflect} from '../../src/gsa/factors/insets.mjs';
import {repairable} from '../../src/gsa/factors/regularities.mjs';
import {phaseScopes,proposeField,checkField} from '../../src/gsa/factors/phase-classes.mjs';
import {scopeFamilies,reviseIntervention} from '../../src/gsa/factors/response-patterns.mjs';
const options=configuration('factoreddrifts');
const field=(w=9,h=8)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
const values=pts=>pts.map(([x,y])=>1+(x+2*y)%5);
const p=field(),v=values(p),wrong=v.with(12,7).with(28,9).with(34,9);
const image=(data,unit=2)=>{
 const p=unit+1;
 return scan(Array.from({length:8*p+1},(_,y)=>Array.from({length:9*p+1},(_,x)=>(
   !(x%p)||!(y%p)?0:data[Math.floor(y/p)*9+Math.floor(x/p)]))));
};

const pts=field(5,5),arr=values(pts);
const contact=i=>arr.flatMap((t,k)=>arr[i]===t?[k]:[]);
const sample=i=>({variable:i,changed:contact(i)});
const learn=ids=>({samples:ids.map(sample),successors:new Map([[0,new Set([1])],[1,new Set([0])]])});
const task=()=>({points:pts,values:arr.map(t=>Number(t===2)),allowed:pts.map(()=>[0]),
  signals:pts.map((_,origin)=>({variable:origin,origin,linked:[],sign:''}))});

test('W044 M · two coordinates can mark distant homologues without implicating their neighbours',()=>{
  const scopes=phaseScopes(pts,[sample(0)]);
  assert.equal(scopes.length,1);
  assert.deepEqual(scopes[0].masks,pts.map((_,i)=>contact(i)));
  assert.deepEqual(scopes[0].masks[0],[0,8,11,19,22]);
  assert.deepEqual(phaseScopes(pts,[sample(0),{variable:1,changed:[1,2]}]),[]);
  assert.deepEqual(phaseScopes(pts,[{variable:0,changed:[0]}]),[]);
});

test('W044 P · a nonadjacent control tests the learned class, a local edit eliminates the hypothesis',()=>{
  const learned=scopeFamilies(pts,[sample(0),sample(8)],options);
  const active=t=>t.forms.some(s=>s.startsWith('phase-'));
  assert(learned.some(active));
  assert(learned.filter(active).every(t=>t.masks[22].includes(11)&&!t.masks[22].includes(21)));
  const updated=scopeFamilies(pts,[sample(0),{variable:8,changed:[8]}],options);
  assert(!updated.some(active));
  assert(!scopeFamilies(pts,[sample(0)],{...options,noPeriod:true}).some(active));
});

test('W045 M · two executable explanations of the same correction have different route lengths',()=>{
  const {values}=task();
  const recovered=scopeFamilies(pts,[sample(0)],options).map(t=>{
    const plan=togglePlan(t.masks,values);
    const end=plan.path.reduce((v,i)=>v.map((x,j)=>t.masks[i].includes(j)?1-x:x),values);
    assert(end.every(x=>x===0));
    return plan.path.length;
  });
  assert(recovered.includes(1)&&recovered.some(n=>n>1));
});

test('W045 P · choose one distinguishing command and count forecast equivalents only once',()=>{
  const study=ids=>reviseIntervention(task(),learn(ids),5,true,options);
  const next=study([0]);
  assert.equal(next.revision.alternatives,3);
  assert.equal(next.path.length,1);
  assert.deepEqual(next.prediction,arr.map(()=>0));
  assert.equal(new Set(next.alternatives.map(t=>t.join())).size,3);
  assert.deepEqual(study([0,0,0]),next);
  const after=study([0,next.index]);
  assert(after.revision.alternatives<next.revision.alternatives);
});

test('W046 M · a regular oblique phase predicts a local minority instead of erasing it',()=>{
  assert.equal(repairable(p,wrong,{restored:true}),undefined);
  const result=repairable(p,wrong,{...options,restored:true});
  assert.deepEqual(result.targets,v);
  assert.deepEqual(result.proof.chosen.operation.drift,[1,2]);
  assert.equal(result.proof.chosen.errors,3);
  assert.equal(repairable(p,v,{...options,restored:true}),undefined);
  assert.equal(repairable(p,wrong,options),undefined);
});

test('W046 P · phase shifts preserve frequencies but move the cells to which corrections belong',()=>{
  const points=field(10,10);
  const frequencies=v=>v.map(x=>v.filter(y=>y===x).length);
  for(const [a,b,period] of [[1,2,5],[2,1,5],[1,-2,5],[2,3,10]]){
    const target=h=>points.map(([x,y])=>'s'+((period*4+a*x+b*y+h)%period));
    const first=target(0),second=target(1);
    assert.deepEqual(frequencies(first),frequencies(second));
    assert(!first.some((v,i)=>v===second[i]));
    for(const v of [first,second]){
      const fit=proposeField(points,v.with(2,null));
      assert.deepEqual(fit.best.targets,v);
      assert(checkField(fit,v).supported);
    }
  }
});

test('W194 M · infer a coordinate transport despite a minority of corrupted readings and a change of scale',()=>{
  const code=v=>String.fromCodePoint(64+v);
  for(const points of [p,p.map(([x,y])=>[16-2*y,x*3-77]),p.map(([x,y])=>[y,-x])]){
    const result=proposeField(points,wrong.map(code));
    assert.deepEqual(result.best.targets,v.map(code));
    assert(checkField(result,v.map(code)).supported);
  }
  assert.deepEqual(phasePartitions([...p,p[0]]),[]);
  assert.deepEqual(phasePartitions(p,{noPeriod:true}),[]);
  assert.deepEqual(phasePartitions(p.map(([x])=>[x,1])),[]);
  assert.deepEqual(phasePartitions(p,{phaseLimit:3}),[]);
});

test('W194 P · falsify an alignment on a strip withheld before fitting, with no self-confirmation',()=>{
  const fit=proposeField(p,wrong),bad=wrong.slice();
  for(const i of fit.held)bad[i]=70;
  assert.deepEqual(proposeField(p,bad),fit);
  assert.equal(checkField(fit,bad).supported,false);
  for(const i of fit.held)bad[i]=null;
  assert.deepEqual(proposeField(p,bad),fit);
  const check=checkField(fit,bad);
  assert.equal(check.supported,false);
  assert.equal(check.matched.length,0);
  assert.equal(check.unknown.length,fit.held.length);
  assert.equal(proposeField(p,v,{held:[4]}),undefined);
});

test('W195 M · identify which readings have independent support instead of editing the whole class',()=>{
  const broken=v.with(3,6).with(25,6);
  const {best}=proposeField(p,broken);
  assert.deepEqual(best.targets.flatMap((x,i)=>broken[i]!==x?[i]:[]),[3,25]);
  assert.equal(proposeField(p,p.map(()=>null)),undefined);
  const tied=v.map((x,i)=>i%2?null:x);
  const hidden=p.flatMap((_,i)=>v[i]===3?[i]:[]);
  assert.equal(proposeField(p,tied,{held:hidden}),undefined);
});

test('W195 P · test a local edit and re-read the reference before crediting it',()=>{
  const tally=()=>({tried:0,fitted:0,rejected:0,qualified:0,proposals:0,selected:0,confirmed:0,contradicted:0,credit:0});
  for(const unit of [2,3]){
    const e={tried:new Map(),transmitted:{},phaseCounts:tally()},plans=[];
    offer(image(wrong,unit),[6],options,e,plans,80);
    const plan=plans.find(t=>t.reconcile?.proof.model.chosen.operation.drift);
    assert(plan);
    const proof=plan.reconcile.proof,{index}=proof;
    assert.equal(proof.prediction[index],v[index]);
    const next=wrong.with(index,v[index]);
    const result=reflect(e,{plan},image(next,unit),false,4,true);
    assert(result.restored);
    assert.equal(e.phaseCounts.confirmed,1);
    assert.equal(e.phaseCounts.credit,0);
    const fit=proposeField(p,next);
    assert.deepEqual(fit.best.targets,v);
    assert.equal(fit.best.disagreements,2);
  }
});

const circuit=[{name:'cycle',apply:([position,latent],command)=>{
  if(command==='turn')return {state:[1-position,latent+1]};
  if(command==='test')return {state:[Number(latent>=2),latent]};
  if(command==='pay')return {state:[position,latent],cost:latent>=2?1:7};
  if(command==='exit')return {state:[position,latent]};
}}];
const verify=(continuations,identify=state=>state[0])=>assessDetour([0,0],
  ['turn','turn'],['exit'],circuit,{satisfied:([p])=>p===0,identify,continuations});

test('W196 M · a cycle can preserve the visible value yet change a later result or price',()=>{
  assert(verify([]).avoidable);
  assert(!verify([],state=>state).avoidable);
  assert(!verify([['test']]).avoidable);
  const cost=verify([['pay']]);
  assert(!cost.avoidable);
  assert.equal(cost.future[0].without[0].spent,8);
  assert.equal(cost.future[0].withCycle[0].spent,4);
});

test('W196 P · skip only if every tested continuation remains available and no more costly',()=>{
  assert(!verify([['exit'],['unknown']]).avoidable);
  assert(!verify([['exit'],['pay']]).avoidable);
  assert(verify([['exit'],['exit','exit']]).avoidable);
  const repeat=repeatTest([1,0],[[1],[1]],{variable:0,ref:8,changed:[0],before:[0],after:[1]},[1],true);
  assert(repeat.avoidable);
  assert(repeat.future.every(t=>t.agrees));
});
test('phase discovery has an exact opt-out and leaves older settings intact',()=>{
  assert.equal(options.phaseLaws,true);
  assert.deepEqual(configuration('factoreddriftswithoutdrifts'),configuration('factoredlicensed'));
});
