import assert from 'node:assert/strict';
import test from 'node:test';
import {partitions,coverage,regularities,repairable,implied} from '../../src/gsa/factors/regularities.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {offer,remaining,reflect,bindIntervention} from '../../src/gsa/factors/insets.mjs';
import {inspect,observe,locality,chance,validateLocality} from '../../src/gsa/factors/autonomy.mjs';
import {scopeFor,verify} from '../../scripts/unified/teach-locality.mjs';
import {confirm,verifyRoute} from '../../scripts/unified/regularity-results.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

const rectangle=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
const points=rectangle(8,9),base=points.map(([x,y])=>[1,3,5,3][(x+y)%4]);
const noisy=base.with(12,6).with(18,7).with(31,6);
const state=()=>({transmitted:{},tried:new Map()});
const opts=configuration('factoredregularity');
function screen(values,unit=2){
  const width=1+8*(unit+1),height=1+9*(unit+1);
  return scan(Array.from({length:height},(_,v)=>Array.from({length:width},(_,u)=>{
    if(!(u%(unit+1))||!(v%(unit+1)))return 0;
    return values[Math.floor(v/(unit+1))*8+Math.floor(u/(unit+1))];
  })));
}
function propose(s,e,options=opts){
  const plans=[];
  offer(s,[6],options,e,plans);
  return plans.filter(p=>p.reconcile.issue);
}
test('equality of symbols is preserved under a different palette and change of axes',()=>{
  const rule=repairable(points,noisy);
  assert.deepEqual(rule.targets,base);
  const turn=points.map(([x,y])=>[41-y,16+x]);
  assert.deepEqual(repairable(turn,noisy.map(x=>15-x)).targets,base.map(x=>15-x));
  assert.deepEqual(repairable(points,noisy.map(x=>'s'+x)).targets,base.map(x=>'s'+x));
  for(const unit of [2,3,4])assert.deepEqual(implied(screen(noisy,unit))[0].allowed,base.map(x=>[x]));
});
test('a conflict among ordinary symbols requires earlier support',()=>{
  const damaged=base.with(19,base[20]).with(44,base[45]);
  assert.equal(repairable(points,damaged),undefined);
  assert.deepEqual(repairable(points,damaged,{restored:'evidence'}).targets,base);
  assert.equal(repairable(points,base),undefined);
  assert.equal(repairable(points,points.map(()=>2)),undefined);
  assert.deepEqual(partitions([[0,0],[1,0],[0,0]]),[]);
  assert.deepEqual(partitions([]),[]);
});
test('a tie cannot resolve an unknown member and unrelated variables are untouched',()=>{
  const p={operation:{},groups:[[0,1,2],[3,4],[5,6]]};
  const v=coverage([1,2,null,2,2,1,1],p);
  assert.equal(v.proposals[2],null);
  const q=coverage([1,1,null,2,2,1,1],p);
  assert.equal(q.proposals[2],1);
  assert.equal(q.proposals[1],null);
  assert.deepEqual(regularities([1,2],[]),[]);
});
test('the closure of two compatible symmetries disambiguates an orbit',()=>{
  const pts=rectangle(12,10);
  const truth=pts.map(([x,y])=>{x=Math.min(x,11-x);y=Math.min(y,9-y);return 1+(x*x+2*y+x*y)%5});
  const v=truth.slice();
  for(const i of [3,13,24,41])v[i]=1+v[i]%5;
  const rule=repairable(pts,v,{restored:true,noPeriod:true});
  assert.deepEqual(rule.targets,truth);
  assert.equal(rule.proof.chosen.operation.symmetry.length,2);
  assert.equal(repairable(pts,v,{restored:true,noPeriod:true,noClosureOfGroup:true}),undefined);
});
test('a provisional forecast is checked independently of the anticipated scope',()=>{
  const e=state(),s=screen(noisy);
  const [p]=propose(s,e);
  const t=p.reconcile.proof;
  assert(!confirm(t,opts));
  assert.equal(t.path.length,3);
  const questions=[];
  bindIntervention(p,(name,subject,value,alt,read)=>questions.push([name,value,read]));
  const n=screen(noisy.with(t.index,4));
  assert.deepEqual(questions[0][2](n),questions[0][1]);
  assert.notDeepEqual(questions[1][2](n),questions[1][1]);
  const result=reflect(e,{plan:p},n,false,'future');
  assert.equal(result.stop,'future');
  assert.deepEqual(propose(n,e),[]);
  assert.throws(()=>confirm({...t,prediction:t.values},opts));
  assert.equal(verifyRoute({steps:[]},new Map([[0,{t}]]),0),false);
});
test('an independent repair followed by no credit refutes sufficiency',()=>{
  const e=state(),s=screen(base.with(6,7)),[p]=propose(s,e);
  assert(confirm(p.reconcile.proof,opts));
  const effect=reflect(e,{plan:p},screen(base),false,'still');
  assert(effect.local&&effect.restored);
  assert.equal(effect.stop,'still');
  assert.deepEqual(e.transmitted,{});
  const fresh=state(),[q]=propose(s,fresh);
  assert(reflect(fresh,{plan:q},null,true,'new').closed);
  assert.equal(fresh.transmitted.regularity,'new');
});
test('the locality estimate reacts to observations from unrelated decisions',()=>{
  const e=state(),s=screen(noisy),p=implied(s)[0].sites[12].slice(0,2);
  const a=inspect(e,s,[6],p,remaining);
  assert.equal(a.proof[0].confidence,.5);
  assert.deepEqual(observe(e,a.requests,null,remaining),[null]);
  const b=screen(noisy.with(12,base[12]));
  assert.deepEqual(observe(e,a.requests,b,remaining),['alone']);
  const c=inspect(e,b,[6],p,remaining);
  assert(c.proof[0].confidence>.5);
  assert.deepEqual(observe(e,c.requests,b,remaining),['none']);
  const d=inspect(e,b,[6],p,remaining);
  assert.equal(d.proof[0].confidence,.5);
  assert.deepEqual(observe(e,d.requests,screen(base),remaining),['other']);
  assert(inspect(e,b,[6],p,remaining).proof[0].confidence<.5);
});
test('the compressed lesson excludes the recipient and accepts only the declared vocabulary',()=>{
  const study=read(evidence+'U105-locality.json.gz');
  verify(study);
  for(const {test:targets,donors}of study.folds){
    assert(targets.every(x=>!donors.includes(x)));
    const m=scopeFor(targets[0]);
    assert.equal(validateLocality(m),m);
    assert(chance(m,0).confidence>0);
    assert.throws(()=>validateLocality({...m,code:targets[0]}));
  }
  assert(!locality.includes('code'));
  assert.equal(chance(undefined,0).confidence,.5);
});
test('one mechanism can be removed without reactivating a discarded decision rule',()=>{
  assert(opts.regular&&opts.keepFrequency&&opts.observationOnly);
  assert(!configuration('factoredregularitywithoutregularity').regular);
  assert(configuration('factoredregularitywithoutperiodreflections').noReflection);
  assert(!configuration('factoredregularitywithoutreservation').keepFrequency);
  assert(!configuration('factoreddiscrimination').regular);
});
