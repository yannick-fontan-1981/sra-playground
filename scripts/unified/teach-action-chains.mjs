// Pair the publicly visible effect of an intervention with the next
// demonstrated decision, including witnessed aliases. Demonstration
// likelihood cannot be read as a causal label or a victory estimate.
import assert from 'node:assert/strict';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {collect,learnComparisons,overview,supportFor} from './teach-action-evidence.mjs';
import {orderScores,priorFor} from './teach-relations.mjs';
import {successes} from './success-contrasts.mjs';
import {decode} from './distill-records.mjs';
import {links,continuation,linkMask} from '../../src/gsa/factors/action-chains.mjs';
import {address,predicates} from '../../src/gsa/factors/action-evidence.mjs';
import {scan,key,locus} from '../../src/gsa/factors/scene.mjs';
import {predict,describe,checkTree} from '../../src/gsa/factors/induction.mjs';
const path=evidence+'U216d-chains.json.gz';
const cache=dir=>dir+'/children.json.gz';
export function series({trace,source,audit}){
  let prior,visits=0,repeated=0,aliases=0;
  const tested=[],next=[],roles=priorFor(source.code);
  for(const [i,t]of trace.events.entries()){
    if(t.d!==6||!t.xy){prior=undefined;continue}
    const scene=scan(decode(t.frame,t.w));
    const visit=audit.rows[i];
    const old=prior;
    prior={scene,p:t.xy,level:source.steps[i].level};
    if(!old||old.level!==prior.level)continue;
    const view=continuation(old.scene,old.p,scene);
    if(!view)continue;
    assert.equal(visit.index,i);
    assert.equal(visit.after.hash,source.steps[i].after);
    visits++;repeated+=+(key(old.p)===key(t.xy));
    if(visit.before.hash===visit.after.hash)continue;
    const points=new Map(),chosen=new Set();
    const add=(p,selected)=>{
      points.set(key(p),p);
      if(selected)chosen.add(key(p));
    };
    add(old.p,false);
    for(const t of scene.objects)add(t.point,false);
    const natural=new Set(points.keys());
    add(t.xy,true);
    for(const {command,result,restored}of visit.forks){
      if(command.action!==6||!command.point)continue;
      assert(restored);
      if(result.hash!==visit.after.hash&&result.won<=visit.before.won)continue;
      aliases++;
      add([command.point.x,command.point.y],true);
    }
    const yes=[],no=[];
    for(const [id,p]of points){
      const site=locus(scene,p);
      const role=k=>site?predict(roles[k],describe(site)):.5;
      const original=.64*role('addressed')+.14*role('responded')+.08*role('reached');
      const value=[linkMask(view,p),address(view.view,p),original,natural.has(id)];
      assert(value.slice(0,2).every(Number.isSafeInteger));
      (chosen.has(id)?yes:no).push(value);
    }
    if(!yes.length||!no.length)continue;
    const masks=a=>[...new Set(a.map(t=>t[0]))];
    tested.push({yes,no,repeated:key(t.xy)===key(old.p),placed:yes.some(t=>t[3])});
    next.push({yes:masks(yes),no:masks(no)});
  }
  return {visits,repeated,aliases,tested,next};
}
export function fit(samples){
  assert.deepEqual(samples.map(t=>t.code).sort(),successes);
  const bank=read(evidence+'U28-bank.json.gz'),scores=[];
  const folds=bank.cohorts.map(({train,test})=>{
    const outside=samples.filter(t=>train.includes(t.code)&&t.next.length);
    const donors=outside.map(t=>t.code);
    assert(donors.every(c=>!test.includes(c)));
    const model=checkTree(learnComparisons(outside,'next',links),links);
    for(const sample of samples.filter(t=>test.includes(t.code)&&t.next.length)){
      const {choice,access}=supportFor(sample.code);
      const prior=([,,p])=>p;
      const imagined=([,m])=>predict(access,m,undefined,predicates);
      const replay=([,m])=>predict(choice,m,undefined,predicates);
      const learned=([m])=>predict(model,m,undefined,links);
      const rank=(fn,select=()=>true)=>sample.tested.filter(select).map(({yes,no})=>orderScores(yes.map(fn),no.map(fn)));
      // The true address may not be proposed at all. Use the same
      // candidate list available to a policy before seeing the answer.
      const visible=(fn,restrict=false)=>sample.tested.filter(t=>!restrict||t.repeated).map(({yes,no})=>{
        const good=yes.filter(t=>t[3]).map(fn),rest=no.filter(t=>t[3]).map(fn);
        if(!good.length)return [0,0,null];
        if(!rest.length)return [1,1,null];
        return orderScores(good,rest);
      });
      scores.push({code:sample.code,available:sample.tested.map(t=>[+t.placed,0,null]),
        base:visible(prior),single:visible(replay),visible:visible(learned),
        returnTap:visible(learned,true),prior:rank(prior),response:rank(imagined),point:rank(replay),chain:rank(learned),
        repeated:rank(learned,t=>t.repeated),different:rank(learned,t=>!t.repeated),
        oldRepeated:rank(prior,t=>t.repeated),oldDifferent:rank(prior,t=>!t.repeated)});
    }
    return {test,donors,hash:digest(model),model};
  });
  assert.deepEqual(scores.map(t=>t.code).sort(),samples.filter(t=>t.next.length).map(t=>t.code).sort());
  const stats=Object.fromEntries(['visits','repeated','aliases'].map(k=>[k,sum(samples,t=>t[k])]));
  const evaluation=overview(scores,Object.keys(scores[0]).filter(k=>k!=='code'));
  for(const k of ['available','base','single','visible','returnTap'])delete evaluation[k].pair;
  return {basis:digest(samples),boundary:digest(bank.identities),stats,folds,evaluation};
}
if(import.meta.main){
  const [mode,dir]=process.argv.slice(2);
  const samples=mode==='--fit'?read(cache(dir)):collect(undefined,series);
  const result=fit(samples);
  if(mode==='--write'){save(cache(dir),samples);save(path,result)}
  else assert.deepEqual(result,read(path));
  console.log(result.stats,result.evaluation);
}
