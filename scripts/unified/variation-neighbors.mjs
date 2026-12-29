import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {addVote,updateChoice} from '../../src/gsa/factors/forecast-votes.mjs';
import {prepareSamples} from './variation-ambiguity.mjs';

export const kinds=['numeric','channel','related','scale'];
function separate(row){
  const [size,axis,cell,...seen]=JSON.parse(row.mask);
  return {size,axis,cell,seen};
}
export function descriptors(row){
  const {size,cell,seen}=separate(row);
  // All levels of conditioning use the very same measured trio. The
  // question, example number and target are unavailable as features.
  const levels=[[size,cell,...seen],row.field,row.companions,row.contrast];
  return levels.map((_,j)=>JSON.stringify(levels.slice(0,j+1)));
}
export function learn(rows){
  const index=new Map();
  for(const row of rows){
    const {axis}=separate(row);
    for(const key of descriptors(row)){
      if(!index.has(key))index.set(key,new Map());
      addVote(index.get(key),axis,row.target);
    }
  }
  return index;
}
// One unit of prior mass for the first choice. Every OTHER source family
// can distribute one more unit over the readings it supports. Smooth ties
// by the pre-existing order and fall back to each coarser comparison.
export function classify(index,row){
  const {axis}=separate(row);
  const {options,top}=row.forecast;
  const priors=new Map(options.map(value=>[value,Number(value===top)]));
  const levels=descriptors(row),results=[];
  for(const [j,key]of levels.entries()){
    const {chosen,supporting}=updateChoice(priors,index.get(key),axis);
    results.push({kind:kinds[j],chosen,supporting});
  }
  return results;
}
export function evaluate(rows){
  const index=learn(rows);
  const counts=()=>({readings:0,support:0,baseline:0,first:0,changed:0,gain:0,loss:0,novel:0,newBaseline:0,newFirst:0,newGain:0,newLoss:0});
  const totals=Object.fromEntries(kinds.map(k=>[k,counts()]));
  const folds=new Map(),blind=new Map();
  for(const row of rows){
    const {axis}=separate(row);
    if(!folds.has(axis))folds.set(axis,Object.fromEntries(kinds.map(k=>[k,counts()])));
    const predictions=classify(index,row);
    // Same visible input under the same holdout always yields one answer.
    const key=JSON.stringify([axis,descriptors(row).at(-1)]);
    if(blind.has(key))assert.deepEqual(predictions,blind.get(key));
    else blind.set(key,predictions);
    for(const {kind,chosen,supporting}of predictions){
      const first=chosen===row.target,before=row.forecast.top===row.target;
      for(const c of [totals[kind],folds.get(axis)[kind]]){
        c.readings++;c.support+=Number(supporting>0);c.baseline+=+before;c.first+=+first;
        c.changed+=Number(chosen!==row.forecast.top);
        c.gain+=Number(first&&!before);c.loss+=Number(!first&&before);
        if(row.novel){
          c.novel++;c.newBaseline+=+before;c.newFirst+=+first;
          c.newGain+=Number(first&&!before);c.newLoss+=Number(!first&&before);
        }
      }
    }
  }
  for(const k of kinds){
    const t=totals[k];
    assert.equal(t.first-t.baseline,t.gain-t.loss);
    assert.equal(t.newFirst-t.newBaseline,t.newGain-t.newLoss);
    const changes=[...folds.values()].map(f=>f[k].first-f[k].baseline);
    t.improved=changes.filter(x=>x>0).length;
    t.worse=changes.filter(x=>x<0).length;
  }
  return {totals,folds:Object.fromEntries(folds)};
}
if(import.meta.main){
  const [op,tag]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-neighbors.json.gz',report=evaluate(prepareSamples());
  const t=report.totals.numeric,reference=read(evidence+'U309a-frames.json.gz').results[0];
  assert.deepEqual([t.readings,t.novel,t.baseline,t.newBaseline],
    [reference.pairs,reference.novel,reference.first,reference.newFirst]);
  if(op==='--save')save(path,report);
  else {assert.equal(op,'--check');assert.equal(digest(read(path)),digest(report))}
  for(const [k,r]of Object.entries(report.totals))
    console.log(k,r.support,r.first,r.gain,r.loss,r.newFirst,r.newGain,r.newLoss,r.improved,r.worse);
}
