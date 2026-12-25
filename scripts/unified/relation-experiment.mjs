// One evaluation protocol for candidate relations induced from omission
// experiments. All exposure, held-out assignments and checks remain here.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest} from './harness.mjs';
import {mentors} from './distill-records.mjs';
import {readProbes,consequence} from './precedence-probes.mjs';
import {balanced,induce,predict} from '../../src/gsa/factors/induction.mjs';
import {ranking} from './teach-relations.mjs';

function score(model,cases,vocabulary){
  if(!cases.length)return;
  const values=cases.filter(c=>c.yes.length&&c.no.length).map(c=>ranking(model,c,vocabulary));
  const mean=i=>values.length?values.reduce((s,v)=>s+v[i],0)/values.length:undefined;
  const confusion={hit:0,miss:0,refuse:0,falseAlarm:0,open:0};
  for(const c of cases)for(const [k,label] of [['yes',true],['no',false]])for(const mask of c[k]){
    const value=predict(model,mask,undefined,vocabulary);
    confusion[value===.5?'open':label?value>.5?'hit':'miss':value>.5?'falseAlarm':'refuse']++;
  }
  return {confusion,n:values.length,positive:cases.reduce((s,c)=>s+c.yes.length,0),
    negative:cases.reduce((s,c)=>s+c.no.length,0),top:mean(0),chance:mean(1),auc:mean(2)};
}
export function experiment({topic,file,skills,vocabulary,observe,validate,target}){
  const location=evidence+file+'.json.gz';
  const store=(dir,m)=>join(dir,topic,m.code+'.json.gz');
  const roles=skills.concat('chronology');
  function fit(dir){
    const bank=read(evidence+'U28-bank.json.gz'),folds=[],library=new Map(),records={};
    for(const m of mentors){
      const {hash,proof,results,...record}=read(store(dir,m));
      const verified=readProbes(dir,m);
      assert.equal(hash,m.hash);
      assert.equal(proof,verified.proof);
      records[m.code]={hash,proof,...record};
      library.set(m.code,{results,training:Object.fromEntries(roles.map(k=>[k,balanced(results[k])]))});
    }
    for(const {train,test} of bank.cohorts){
      const donors=train.filter(c=>library.has(c));
      assert(donors.every(c=>!test.includes(c)));
      const trained=Object.fromEntries(roles.map(role=>{
        const examples=donors.map(c=>library.get(c).training[role]).filter(t=>t.length);
        return [role,induce(examples,{vocabulary})];
      }));
      const {chronology,...models}=trained;
      validate(models);
      const control=validate({...models,[target]:chronology});
      const scores={};
      for(const c of test.filter(c=>library.has(c))){
        const {results}=library.get(c);
        scores[c]=Object.fromEntries(skills.map(k=>[k,score(models[k],results[k],vocabulary)]));
        scores[c].chronology=score(chronology,results[target],vocabulary);
      }
      folds.push({donors,test,models,control,hash:digest(models),comparison:digest(control),scores});
    }
    return {mentors:digest(mentors),partition:digest(bank.identities),records,folds};
  }
  let bank;
  function select(code,comparison=false){
    bank??=read(location);
    const matches=bank.folds.filter(f=>f.test.includes(code));
    assert.equal(matches.length,1);
    const f=matches[0];
    const models=comparison?f.control:f.models;
    assert(!f.donors.includes(code)&&digest(models)===(comparison?f.comparison:f.hash));
    return validate(models);
  }
  function run(dir,part='fit',total='1'){
    if(part==='fit'){
      const data=fit(dir);
      save(location,data);
      const all=data.folds.flatMap(f=>Object.values(f.scores));
      for(const k of roles){
        const rows=all.map(t=>t[k]).filter(r=>r?.n);
        console.log(k,rows.length,rows.reduce((s,t)=>s+t.positive,0),rows.reduce((s,t)=>s+t.negative,0),
          ['top','chance','auc'].map(c=>(rows.reduce((s,r)=>s+r[c],0)/rows.length).toFixed(4)));
      }
    }else for(const [i,m] of mentors.entries()){
      if(i%Number(total)!==Number(part))continue;
      const {source,rows,proof}=readProbes(dir,m);
      const trials=rows.map(r=>({...r,status:consequence(m,source,r)}));
      const result=observe(source,trials);
      save(store(dir,m),{hash:m.hash,proof,...result});
      console.log(m.code,rows.length,result.results[target].length);
    }
  }
  return {fit,select,run};
}
