// Transfer the *earlier* appearance of a receiver. A late action
// provides a candidate label, never a feature or an input to play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';
import {receiverFeatures,receiverPrior,recognitions} from '../../src/gsa/factors/receiver-attributes.mjs';

const names=['chance','context','mark','transferred','position','site','parts','mean','together','shared','specific'];
const round=x=>Math.round(1000*x)/1000;
export function abstract(rows){
  const prior={};
  for(const [k,vocabulary]of Object.entries(receiverFeatures)){
    const sets=rows.map(t=>{
      const samples=[];
      for(const {descriptions,selected}of t.episodes){
        const yes=descriptions[selected].features[k];if(yes==null)continue;
        const no=descriptions.flatMap((q,i)=>i!==selected&&q.features[k]!=null?[q.features[k]]:[]);
        if(no.length)samples.push({yes:[yes],no});
      }
      return balanced(samples);
    });
    prior[k]=induce(sets,{depth:5,sources:2,vocabulary});
  }
  return receiverPrior(prior);
}
export function rankings(episode,prior){
  const values=episode.descriptions.map(({features,comparison})=>{
    const early=recognitions(features,prior);
    const {transferred}=comparison;
    return {chance:0,...early,...comparison,together:(transferred+early.mean)/2,
      shared:Math.min(early.mean,transferred),specific:(transferred+early.position)/2};
  });
  const r={};
  for(const k of names){
    const target=values[episode.selected][k];
    const above=values.filter(t=>t[k]>target+1e-8).length;
    const tied=values.filter(t=>Math.abs(t[k]-target)<1e-8).length;
    assert(tied>0);
    r[k]=[above,tied];
  }
  return {remote:episode.remote,stable:episode.stable,results:r};
}
function count(scenes){
  const scores={};
  for(const k of names){
    let top=0,top3=0,first=0,alone=0;
    for(const t of scenes){
      const [above,ties]=t.results[k];
      top+=above===0?1/ties:0;top3+=Math.min(1,Math.max(0,(3-above)/ties));
      first+=+(above===0&&ties===1);
      alone+=+(above===0&&ties===1&&t.results.transferred[0]!==0);
    }
    scores[k]={top:round(top),top3:round(top3),first,alone};
  }
  return {n:scenes.length,scores};
}
export function induct(packet,division){
  matchSet(packet.rows,successes);
  assert.equal(packet.proof,digest(packet.rows));
  const folds=[],rows=[];
  for(const {train,test}of division){
    const training=packet.rows.filter(t=>train.includes(t.code)&&t.episodes.length);
    const donors=training.map(t=>t.code);
    assert(!donors.some(k=>test.includes(k)));
    const models=abstract(training);
    folds.push({models,test,donors,hash:digest(models)});
    for(const row of packet.rows.filter(t=>test.includes(t.code)))
      rows.push({code:row.code,cases:row.episodes.map(t=>rankings(t,models))});
  }
  matchSet(rows,successes);
  const scenes=rows.flatMap(t=>t.cases),remote=scenes.filter(t=>t.remote);
  const measurement={scope:'Development only. The tested family is excluded from training. All displayed contrasts are ranked at the first usable movement identification. An earlier appearance precedes the location of the credited approach, including unstable marks. No route feasibility or victory is established.',
    source:packet.proof,all:count(scenes),remote:count(remote),stable:count(remote.filter(t=>t.stable)),rows};
  return {lessons:{inputs:packet.proof,folds},measurement};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {measurement:r,lessons}=induct(read(evidence+'U397b-classes.json.gz'),read(evidence+'U28-bank.json.gz').cohorts);
  const reference=read(evidence+'U397a-targets.json');
  for(const k of ['all','remote','stable']){
    for(const name of names.slice(0,4))assert.equal(r[k].scores[name].top,reference[k].counts[name].expected);
    console.log(k,r[k].n,names.map(t=>r[k].scores[t].top).join(' '));
  }
  save(process.argv[2],r);save(process.argv[3],lessons);
}
