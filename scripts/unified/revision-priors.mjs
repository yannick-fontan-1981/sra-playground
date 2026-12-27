// Offline archive -> relational masks -> supervised induction. The only
// training signal is actual credit. Human language, judgments, the selected
// game's labels and the public response of a modified branch are excluded.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {folder,games,teaching,variant,loadTape,demonstrated,command,checkPair} from './oracle-archive.mjs';
import {exclusions} from './partition.mjs';
import {revisionTerms,historyEffects,editMask,restrictedTerms,learnRevisions,anticipateRevision}
  from '../../src/gsa/factors/plan-contrasts.mjs';

export const priorFile=evidence+'U170-priors.json.gz';
const sources=read(evidence+'U28-bank.json.gz');
const {sets}=exclusions(sources.identities);
export const rosters=sources.cohorts.map(({test,train})=>{
  for(const c of test){
    assert.deepEqual(sets.get(c),new Set(test));
    assert.equal(test.length+train.length,sets.size);
    assert(train.every(k=>!sets.get(c).has(k)));
  }
  return {test,train};
});
const family=new Map(sources.identities.map(x=>[x.code,x.fold]));

export function gridScene(grid){
  assert(typeof grid==='string'&&grid.length===4096);
  const rows=grid.match(/.{64}/g);
  return {w:64,h:64,rows,inks:new Set(grid)};
}

// The tape contains pre-action states only. No frame after the last input,
// no budgets, completion flags or movie lengths are used for the description.
export function priorEffects(tape,level,steps){
  const t=tape[level-1];
  if(!t.won||digest(steps)!==digest(t.steps.map(command)))return [];
  return historyEffects(t.steps.map(s=>gridScene(s.grid)));
}
export const addition=read(folder+'contrasts.json');
const historical=read(folder+'trials.json'),supplement=read(evidence+'U169-contrasts.json.gz');
assert.equal(digest(historical),addition.prior);
assert.equal(supplement.proposals,digest(addition));
export function lessonSource(code,cache){
  const lesson=teaching(code),plan=addition.plans[code];
  const tape=cache?loadTape(cache,code):null;
  const path=level=>demonstrated(code,level,lesson,plan,tape);
  const materials=[[lesson,historical.records[code]],[plan,supplement.records[code]]];
  return {lesson,plan,tape,path,materials};
}
function examples(cache,known){
  const rows=[];
  for(const code of Object.keys(games).sort()){
    const {materials,lesson,tape,path}=lessonSource(code,cache);
    const views=new Map();
    for(const [batch,[part,runs]]of materials.entries()){
      if(!part)continue;
      for(const [i,p] of part.probes.entries()){
        const row=runs.rows[i],label=code+'/'+i;
        assert.notEqual(checkPair(row,p,i,label),'unavailable');
        let mask;
        if(tape){
          const steps=p.control??path(p.level);
          assert.equal(row.reference.count,steps.length);
          assert.equal(variant(steps,p.edits).length,row.changed.planned);
          const k=digest([p.level,steps]);
          if(!views.has(k))views.set(k,priorEffects(tape,p.level,steps));
          mask=editMask(steps,p.edits,views.get(k));
        }else mask=known[rows.length].mask;
        rows.push({code,batch,probe:i+1,design:row.design,review:p.review,
          law:lesson.reviews[p.review-1].law,level:p.level,mask,credit:row.changed.credit});
      }
    }
  }
  return rows;
}

function shuffle(list,seed){
  const copy=list.map(q=>q.credit);
  for(let i=copy.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=Math.floor((seed/4294967296)*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return list.map((q,i)=>({mask:q.mask,credit:copy[i]}));
}

export function training(roster,rows){
  const allowed=new Set(roster.train);
  const donors=rows.filter(r=>r.batch===0&&allowed.has(r.code));
  const groups=new Map();
  for(const {mask,credit,code}of donors){
    const k=family.get(code);
    assert(Number.isSafeInteger(k));
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push({mask,credit});
  }
  const baskets=[...groups.values()];
  const models={base:learnRevisions(baskets,[])};
  for(const [name,terms]of Object.entries(restrictedTerms)){
    models[name]=learnRevisions(baskets,terms);
  }
  // Shuffle outcomes within each donor basket. Keep that basket's prevalence.
  const random=Array.from({length:16},(_,i)=>learnRevisions(
    baskets.map((list,j)=>shuffle(list,(i+1)*100003+j*41413))));
  return {donors:new Set(donors.map(x=>x.code)).size,examples:donors.length,
    families:baskets.length,hash:digest(baskets),models,random};
}

const round=x=>Math.round(x*1e5)/1e5;
export function score(rows,get){
  let n=0,good=0,positive=0,truePositive=0,loss=0;
  for(const row of rows)for(const p of [get(row)].flat()){
    assert(Number.isFinite(p)&&p>=0&&p<=1);
    n++;positive+=+row.credit;good+=+((p>=.5)===row.credit);
    loss+=(p-Number(row.credit))**2;
    truePositive+=+(row.credit&&p>=.5);
  }
  if(!n)return {n:0};
  return {n,positive,good,accuracy:round(good/n),balanced:positive&&positive<n?
    round((truePositive/positive+(good-truePositive)/(n-positive))/2):null,brier:round(loss/n)};
}
function metrics(rows){
  return Object.fromEntries(['base',...Object.keys(restrictedTerms),'random'].map(key=>
    [key,score(rows,r=>r.estimates[key])]));
}
export function fit(cache,known){
  const rows=examples(cache,known);
  const splits=rosters.map(({train,test},split)=>{
    const fit=training({train,test},rows);
    const {models,random,...size}=fit;
    for(const r of rows.filter(t=>test.includes(t.code))){
      const estimates=Object.fromEntries(Object.entries(models).map(([key,m])=>
        [key,anticipateRevision(m,r.mask).chance]));
      estimates.random=random.map(m=>anticipateRevision(m,r.mask).chance);
      r.split=split;r.estimates=estimates;
    }
    return {test,train,...size,models,permuted:digest(random)};
  });
  assert(rows.every(r=>r.estimates));
  const waves=[0,1].map(batch=>metrics(rows.filter(r=>r.batch===batch)));
  const stats=metrics(rows);
  return {archive:digest(sources.identities),terms:revisionTerms,splits,rows,waves,stats};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [mode='--check',cache]=process.argv.slice(2);
  const make=mode==='--write';
  assert(make?cache:mode==='--check');
  const stored=make?null:read(priorFile);
  const result=fit(cache,stored?.rows);
  if(make)save(priorFile,result);
  else assert.equal(digest(result),digest(stored));
  console.log(result.stats,result.waves[1],result.splits.map(t=>[t.donors,t.examples,t.families]));
}
