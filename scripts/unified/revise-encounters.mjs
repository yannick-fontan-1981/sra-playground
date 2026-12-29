import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,evidence,digest,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {readEffect,effects,validate} from '../../src/gsa/factors/encounter-effects.mjs';
import {EffectMemory} from '../../src/gsa/factors/effect-memory.mjs';
import {guardCounts} from '../../src/gsa/factors/guard-revision.mjs';

const trials=['fixed','simple','joint'];
const steps=[0,.05,.1,.2,.3];
function init(){
  return {ranking:Object.fromEntries(trials.map(k=>[k,{total:0,units:0,first:0,won:0,lost:0,tied:0}])),
    override:Object.fromEntries(trials.map(k=>[k,steps.map(margin=>({margin,choices:0,
      offered:0,executed:0,gains:0,losses:0,steady:0,replacements:0}))])),
    simple:guardCounts(),joint:guardCounts()};
}
function compare(t,method,rank,reference,labels,real){
  const valid=labels.map((y,i)=>i).filter(i=>labels[i]!=null);
  if(valid.length<2)return;
  const maximum=a=>{
    const x=Math.max(...valid.map(i=>a[i]));
    const top=valid.filter(i=>Math.abs(a[i]-x)<1e-9);
    return {top,hits:12*top.filter(i=>labels[i]).length/top.length};
  };
  const {top,hits}=maximum(rank);
  if(valid.some(i=>labels[i])&&valid.some(i=>!labels[i])){
    const stats=t.ranking[method],before=maximum(reference).hits;
    stats.total++;stats.units+=hits;
    stats.first+=+(top.length===1&&hits===12);
    stats[hits>before?'won':hits<before?'lost':'tied']++;
  }
  if(real===-1||labels[real]==null||valid.length!==labels.length)return;
  const peak=Math.max(...rank);
  const best=rank.indexOf(peak);
  const replace=top.length===1&&best!==real;
  for(const r of t.override[method]){
    r.choices++;r.offered+=+labels.some(Boolean);r.executed+=+labels[real];
    if(!replace||peak-rank[real]<=r.margin+1e-9)continue;
    r.replacements++;
    if(labels[real]===labels[best])r.steady++;
    else r[labels[best]?'gains':'losses']++;
  }
}
function add(a,b){for(const k of Object.keys(a))a[k]+=b[k]}
export function assess(packet,lessons){
  assert.equal(packet.proof,digest(packet.rows));assert.equal(packet.proof,lessons.inputs);
  matchSet(packet.rows,successes);
  const totals=Object.fromEntries(effects.map(k=>[k,init()]));
  const games=[];
  let distinct=0,real=0,contradictions=0;
  for(const {code,episodes}of packet.rows){
    const folds=lessons.folds.filter(t=>t.test.includes(code));
    assert.equal(folds.length,1);
    const [model]=folds;assert(!model.donors.includes(code));assert.equal(model.hash,digest(model.models));
    const single=new EffectMemory(validate(model.models)),joint=new EffectMemory(model.models);
    const before=Object.fromEntries(effects.map(k=>[k,trials.map(t=>totals[k].ranking[t].units)]));
    for(const episode of episodes)for(const group of episode){
      const selected=group.findIndex(t=>t.real);
      if(group.length>1)for(const k of effects){
        const a=single.study(group,k,false),b=joint.study(group,k,true);
        const fixed=a.forecast.map(t=>t.fixed);
        const predictions=[fixed,a.forecast.map(t=>t.revised),b.forecast.map(t=>t.revised)];
        const labels=group.map(t=>readEffect(t,k));
        for(const [i,method]of trials.entries())compare(totals[k],method,predictions[i],fixed,labels,selected);
      }
      if(selected!==-1){
        single.observe(group[selected]);joint.observe(group[selected]);real++;
      }
    }
    const differences={};
    for(const k of effects){
      differences[k]=trials.map((t,i)=>totals[k].ranking[t].units-before[k][i]);
      add(totals[k].simple,single.counts[k]);add(totals[k].joint,joint.counts[k]);
    }
    distinct+=joint.records.size;contradictions+=joint.contradictions;
    games.push({code,units:differences});
  }
  return {scope:'Development only. Each trial is predicted before reading any fork. Only the historically executed gesture updates local memory, never an imagined replacement. Memory spans this game alone. One score point is twelve units. Override compares a unique proposed winner with the historical gesture when every answer is readable. These are one-step opportunities and harms, not rolled-out trajectories.',
    input:packet.proof,rules:digest(lessons),real,contradictions,retained:distinct,trials,totals,games};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const results=assess(read(evidence+'U400a-encounters.json.gz'),read(evidence+'U400b-rules.json.gz'));
  save(process.argv[2],results);
  for(const [k,t]of Object.entries(results.totals))console.log(k,JSON.stringify(
    trials.map(p=>[t.ranking[p].total,t.ranking[p].units/12,t.ranking[p].won,t.ranking[p].lost])),
    t.joint.programs,t.joint.distinct,t.joint.current,t.joint.adapted);
  console.log('interventions',JSON.stringify(results.totals.credit.override.joint));
}
