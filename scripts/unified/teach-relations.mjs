// No strategy name or scene annotation is used to teach a rule. The
// evaluation parent keeps the source identity solely for exclusion.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {evidence,read,save,digest} from './harness.mjs';
import {recordAt,mentors,decode} from './distill-records.mjs';
import {scan,locus,unit,at,move,displacements,taxicab} from '../../src/gsa/factors/scene.mjs';
import {contrasts,balanced,induce,roles,predict,checkPrior} from '../../src/gsa/factors/induction.mjs';

const dictionary=()=>Object.fromEntries(roles.map(r=>[r,[]]));
const mark=(s,target,p)=>{
  const t=locus(s,p);
  if(t)target.add(t.i);
};
export function observations(events){
  const tasks=dictionary();
  const sight=e=>scan(decode(e.frame,e.w));
  let s=sight(events[0]),moving=[];
  for(const [i,e] of events.entries()){
    const next=events[i+1]&&sight(events[i+1]);
    const expectations=Object.fromEntries(roles.map(k=>[k,new Set()]));
    if(e.xy)mark(s,expectations.addressed,e.xy);
    if(e.credit){
      // A final contact is a candidate goal. Extrapolation from the last
      // measured stride is only a proxy and is scored separately.
      if(e.xy)mark(s,expectations.reached,e.xy);
      if(move(e.d))for(const u of moving){
        const t=s.objects.find(t=>t.signature===u.signature);
        if(t)mark(s,expectations.reached,at(t.p,unit[e.d],u.step));
      }
      moving=[];
    }else if(next&&typeof e.d==='number'){
      const {pairs,lost}=displacements(s,next);
      for(const t of lost)expectations.responded.add(t.i);
      if(move(e.d)){
        const moved=[];
        for(const {old:t,now:n,d} of pairs){
          const step=taxicab(t.p,n.p);
          if(!step||step>Math.max(t.scale*3,Math.min(s.w,s.h)/5))continue;
          if(d[0]!==unit[e.d][0]*step||d[1]!==unit[e.d][1]*step)continue;
          expectations.translated.add(t.i);moved.push({signature:n.signature,step});
          const q=locus(s,n.p);
          if(q&&q.i!==t.i)expectations.approached.add(q.i);
        }
        if(moved.length)moving=moved;
      }
    }else moving=[];
    for(const [role,ids] of Object.entries(expectations)){
      if(!ids.size)continue;
      const sample=contrasts(s,ids);
      if(sample)tasks[role].push(sample);
    }
    s=next;
  }
  return tasks;
}
export const location=evidence+'U61-role-priors.json.gz';
const file=(dir,m)=>join(dir,'readings',m.code+'.json.gz');
export function prepare(dir,m){
  const trace=recordAt(dir,m);
  const results=observations(trace.events);
  save(file(dir,m),{hash:m.hash,results});
  return roles.map(k=>results[k].length);
}
// Ties receive their expected performance under random permutation.
// A teacher selecting an object is evidence of behaviour, not of causality.
export function ranking(tree,{yes,no},vocabulary){
  const scores=xs=>xs.map(x=>predict(tree,x,undefined,vocabulary));
  return orderScores(scores(yes),scores(no));
}
export function orderScores(good,rest){
  const top=Math.max(...good,...rest);
  const hits=good.filter(v=>v===top).length;
  const concordance=good.reduce((s,g)=>s+rest.reduce((n,r)=>n+(g>r?1:g===r?.5:0),0),0)/(good.length*rest.length);
  return [hits/(hits+rest.filter(v=>v===top).length),good.length/(good.length+rest.length),concordance];
}
export function fit(dir){
  const compiled=new Map(),bank=read(evidence+'U28-bank.json.gz'),folds=[];
  for(const m of mentors){
    const {hash,results}=read(file(dir,m));
    assert.equal(hash,m.hash);
    compiled.set(m.code,Object.fromEntries(roles.map(k=>[k,balanced(results[k])])));
  }
  for(const {train,test} of bank.cohorts){
    const donors=train.filter(c=>compiled.has(c));
    assert(donors.every(c=>!test.includes(c)));
    const models=checkPrior(Object.fromEntries(roles.map(role=>[role,induce(donors.map(c=>compiled.get(c)[role]).filter(t=>t.length))])));
    const scores={};
    for(const code of test.filter(c=>compiled.has(c))){
      const m=mentors.find(t=>t.code===code);
      const {results}=read(file(dir,m));
      scores[code]={};
      for(const role of roles){
        const cases=results[role].map(t=>ranking(models[role],t));
        if(cases.length){
          const mean=i=>cases.reduce((s,v)=>s+v[i],0)/cases.length;
          scores[code][role]={n:cases.length,hit:mean(0),random:mean(1),auc:mean(2)};
        }
      }
    }
    folds.push({test,donors,models,hash:digest(models),scores});
  }
  return {mentors:digest(mentors),partition:digest(bank.identities),folds};
}
let current;
export function priorFor(code){
  current??=read(location);
  const matches=current.folds.filter(f=>f.test.includes(code));
  assert.equal(matches.length,1);
  const {models,donors,hash}=matches[0];
  assert(!donors.includes(code)&&digest(models)===hash);
  return checkPrior(models);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,part='fit',total='1']=process.argv.slice(2);
  if(part==='fit'){
    const data=fit(dir);
    save(location,data);
    const all=data.folds.flatMap(f=>Object.values(f.scores));
    for(const r of roles){
      const a=all.map(t=>t[r]).filter(Boolean);
      console.log(r,a.length,a.reduce((s,t)=>s+t.n,0),['hit','random','auc'].map(k=>(a.reduce((s,t)=>s+t[k],0)/a.length).toFixed(4)));
    }
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(part))continue;
    console.log(m.code,prepare(dir,m).join());
  }
}
