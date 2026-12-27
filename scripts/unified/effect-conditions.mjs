// Train separate questions under the same held-out origin/kinship gate.
// This code organizes a scientific test. Its metadata cannot enter GSA.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {checkPair,command,games} from './oracle-archive.mjs';
import {lessonSource,rosters,priorFile,gridScene,score} from './revision-priors.mjs';
import {proposalFile} from './revision-design.mjs';
import {studyFile} from './revision-results.mjs';
import {editMask,anticipateRevision} from '../../src/gsa/factors/plan-contrasts.mjs';
import {dependencyKind,knownPlan,effectTerms,actionTerms,effectMask,learnEffects,forecastEffect}
  from '../../src/gsa/factors/effect-conditions.mjs';

export const trainingFile=evidence+'U172-learned.json.gz';
const lineage=read(evidence+'U28-bank.json.gz').identities;
const families=new Map(lineage.map(t=>[t.code,t.fold]));
const earlier=read(proposalFile),measured=read(studyFile);
assert.equal(measured.protocol,digest(earlier));
const first=read(priorFile);

export function material(code,cache){
  const d=lessonSource(code,cache);
  const sources=d.materials.concat([[earlier.plans[code],measured.records[code]]]);
  const store=new Map();
  const episode=(level,control)=>{
    const token=JSON.stringify([level,control]);
    if(store.has(token))return store.get(token);
    const steps=control??d.path(level);
    const t=d.tape[level-1];
    const views=t.won&&digest(steps)===digest(t.steps.map(command))?t.steps.map(p=>gridScene(p.grid)):[];
    const view=knownPlan(steps,views);
    store.set(token,view);
    return view;
  };
  return {...d,sources,episode};
}
function corpus(cache,known){
  const rows=[];
  for(const code of Object.keys(games).sort()){
    const {sources,episode}=material(code,cache);
    for(const [batch,[part,results]]of sources.entries()){
      if(!part)continue;
      for(const [i,p]of part.probes.entries()){
        const r=results.rows[i];
        if(checkPair(r,p,i,code)==='unavailable')continue;
        const id=digest([code,batch,i,r.design]);
        let facts;
        if(cache){
          const ep=episode(p.level,p.control);
          const task=dependencyKind(ep.plan,p.edits);
          if(!task)continue;
          const mask=effectMask(ep,p.edits),original=editMask(ep.plan,p.edits,ep.effects);
          if(batch===2)assert.equal(original,p.mask);
          facts={task,mask,original};
        }else{
          const s=known.get(id);
          if(!s)continue;
          const {task,mask,original}=s;
          facts={task,mask,original};
        }
        rows.push({id,code,level:p.level,batch,index:i,...facts,credit:r.changed.credit});
      }
    }
  }
  return rows;
}
export function fitRoster(roster,rows){
  const donors=rows.filter(r=>roster.train.includes(r.code));
  assert(donors.every(r=>!roster.test.includes(r.code)));
  const clusters=Object.groupBy(donors,r=>families.get(r.code));
  const inputs=Object.values(clusters).map(g=>g.map(({task,mask,credit,batch})=>({task,mask,credit,batch})));
  const abstract=inputs.map(g=>g.filter(t=>t.batch<2));
  return {proof:digest(inputs),actions:learnEffects(inputs,actionTerms),
    earlier:learnEffects(abstract),full:learnEffects(inputs)};
}
export function predictions(models,originalModel,{task,mask,original}){
  const before=anticipateRevision(originalModel,original).chance;
  const actions=forecastEffect(models.actions,task,mask).chance;
  const earlier=forecastEffect(models.earlier,task,mask).chance;
  const {chance,proof}=forecastEffect(models.full,task,mask);
  return {before,actions,earlier,chance,proof};
}
export const measures=rows=>Object.fromEntries(['before','actions','earlier','chance'].map(k=>
  [k,score(rows,r=>r[k])]));
export function learn(cache,known){
  const rows=corpus(cache,new Map(known?.map(t=>[t.id,t])??[]));
  const learners=rosters.map((r,split)=>{
    const learned=fitRoster(r,rows);
    for(const item of rows.filter(t=>r.test.includes(t.code))){
      const result=predictions(learned,first.splits[split].models.all,item);
      if(item.batch===2)assert.equal(result.before,earlier.plans[item.code].probes[item.index].chance);
      Object.assign(item,{split,...result});
    }
    return learned;
  });
  const results=rows.filter(t=>t.batch===2);
  return {terms:effectTerms,source:digest(first),history:digest(measured),rows,learners,results:measures(results)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',cache]=process.argv.slice(2);
  const make=mode==='--write';
  assert(make?cache:mode==='--check');
  const previous=make?null:read(trainingFile);
  const data=learn(cache,previous?.rows);
  if(make)save(trainingFile,data);
  else assert.equal(digest(data),digest(previous));
  console.log(data.rows.length,data.results);
}
