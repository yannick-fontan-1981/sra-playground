import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {readEffect,projections,validate} from '../../src/gsa/factors/encounter-effects.mjs';
import {objectives,lensNames,aggregate,learnApproaches,validateApproaches,predictions} from '../../src/gsa/factors/approach-classes.mjs';
import {signature} from './scope-effects.mjs';

const methods=['prior',...lensNames,'mean','tie','pool'];
const init=()=>({pairs:0,distinct:0,mixed:0,unbound:0,original:0,
  same:Object.fromEntries(lensNames.map(k=>[k,0])),
  views:Object.fromEntries(methods.map(k=>[k,{right:0,wrong:0,tie:0,units:0,gain:0,loss:0}]))});
export function auditScores(stats,group,prior,models,k){
  const ratings=group.map(row=>{
    const old=projections(prior,row,k).mean;
    const p=predictions(models,row,k);
    return {...p,prior:old,pool:(old+p.mean)/2};
  });
  const labels=group.map(t=>readEffect(t,k));
  const eligible=ratings.map((_,i)=>i).filter(i=>labels[i]!=null);
  if(!eligible.some(i=>labels[i])||!eligible.some(i=>!labels[i]))return;
  for(const [index,a]of eligible.entries())for(const b of eligible.slice(index+1)){
    if(labels[a]===labels[b])continue;
    stats.pairs++;
    if(signature(group[a])!==signature(group[b]))continue;
    stats.original++;stats.mixed+=+(group[a].input!==group[b].input);stats.unbound+=+(group[a].site==null);
    for(const f of lensNames)stats.same[f]+=+(group[a][f]===group[b][f]);
    stats.distinct+=+lensNames.some(f=>group[a][f]!==group[b][f]);
    for(const method of methods){
      const f=method==='tie'?'mean':method;
      const diff=ratings[a][f]-ratings[b][f];
      const status=Math.abs(diff)<1e-9?'tie':(diff>0)===labels[a]?'right':'wrong';
      stats.views[method][status]++;
    }
  }
  let baseline,shortlist;
  for(const method of methods){
    const subset=method==='tie'?shortlist:eligible;
    const f=method==='tie'?'mean':method;
    const peak=Math.max(...subset.map(i=>ratings[i][f]));
    const choice=subset.filter(i=>Math.abs(ratings[i][f]-peak)<1e-9);
    const units=12*choice.filter(i=>labels[i]).length/choice.length;
    if(method==='prior'){baseline=units;shortlist=choice}
    const m=stats.views[method];m.units+=units;m.gain+=+(units>baseline);m.loss+=+(units<baseline);
  }
}

export function audit(packet,previous){
  assert.equal(digest(packet.rows),packet.proof);assert.equal(packet.previous,previous.inputs);
  matchSet(packet.rows,successes);
  const sources=packet.rows.map(t=>({code:t.code,groups:t.episodes.flat(),table:aggregate(t.episodes.flat())}));
  const folds=[],totals=Object.fromEntries(objectives.map(k=>[k,init()])),games=[];
  const units=()=>Object.fromEntries(objectives.map(k=>[k,methods.map(m=>totals[k].views[m].units)]));
  for(const {donors,test,models:old,hash}of previous.folds){
    assert(!test.some(x=>donors.includes(x)));assert.equal(hash,digest(old));validate(old);
    const data=sources.filter(t=>donors.includes(t.code));
    assert.deepEqual(donors,data.map(t=>t.code));
    const models=validateApproaches(learnApproaches(data.map(t=>t.table)));
    folds.push({test,donors,models,hash:digest(models)});
    for(const {code,groups}of sources.filter(t=>test.includes(t.code))){
      const start=units();
      for(const group of groups)if(group.length>=2)
        for(const k of objectives)auditScores(totals[k],group,old,models,k);
      const delta=units();
      for(const k of objectives)delta[k]=delta[k].map((n,i)=>n-start[k][i]);
      games.push({code,delta});
    }
  }
  matchSet(games,successes);
  const expected=read(evidence+'U406a-effects.json');
  for(const k of objectives){
    assert.equal(totals[k].views.prior.units,expected.by[k].aggregate.prior.units);
    assert.equal(totals[k].original,expected.by[k].ambiguousPairs);
  }
  return {bank:{inputs:packet.proof,folds},report:{
    scope:'Admitted games, donor exclusion from the U400b folds. Distinguishability and decisions are separate tests. Pair counts are for opposite outcomes with previously identical feature masks. Menu hits use twelfths of a point and divide ties equally. The tie arm intervenes only within the best inherited score.',
    inputs:packet.proof,methods,totals,games}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {bank,report}=audit(read(evidence+'U407a-roles.json.gz'),read(evidence+'U400b-rules.json.gz'));
  save(process.argv[2],bank);save(process.argv[3],report);
  for(const [k,t]of Object.entries(report.totals))
    console.log(k,t.original,t.distinct,t.views.mean,Object.values(t.views).map(r=>r.units).join('/'));
}
