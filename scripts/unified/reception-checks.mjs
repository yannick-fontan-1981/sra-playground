import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {outcome,readouts,validatePrior} from '../../src/gsa/factors/receptions.mjs';
import {Reliability} from '../../src/gsa/factors/reception-evidence.mjs';

const variants=['mean','combined','supported','selective','differential','preserved','local','site'];
const cuts=[0,.5,.6,.7,.75,.8,.85,.9,.95];
const start=()=>Object.fromEntries(readouts.map(f=>[f,Object.fromEntries(variants.map(k=>[k,
  {tested:0,hits:0,unique:0,good:0,changed:0,down:0,up:0,
    ...f==='credit'&&{calls:cuts.map(threshold=>({threshold,positive:0,negative:0,chosen:0,credits:0,
      newCredits:0,forgone:0,defeats:0,absent:0}))}}]))]));
function assess(summary,field,rows){
  const relevant=rows.filter(t=>t.truth!=null);
  const separated=relevant.some(t=>t.truth)&&relevant.some(t=>!t.truth);
  let reference;
  for(const v of variants){
    const stats=summary[field][v];
    const first=Math.max(...relevant.map(t=>t.predicted[v]));
    const top=relevant.filter(t=>t.predicted[v]===first);
    if(separated){
      const correct=top.filter(t=>t.truth).length;
      stats.tested++;
      const won=12*correct/top.length;
      reference??=won;
      stats.hits+=won;stats.changed+=+(won!==reference);
      stats.down+=Math.max(0,reference-won);stats.up+=Math.max(0,won-reference);
      if(top.length===1){stats.unique++;stats.good+=correct}
    }
    if(!stats.calls||rows.length<2||rows.length!==relevant.length||top.length!==1)continue;
    const [best]=top;
    for(const q of stats.calls){
      if(first<q.threshold)continue;
      q.chosen++;q.credits+=+best.truth;
      q.positive+=+separated;q.negative+=+!relevant.some(t=>t.truth);
      q.newCredits+=+(!rows[0].truth&&best.truth);q.forgone+=+(rows[0].truth&&!best.truth);
      q.defeats+=+(best.kind==='loss');q.absent+=+(best.kind==='absent');
    }
  }
}
export function study(packet,training){
  assert.equal(training.inputs,digest(packet.rows));
  matchSet(packet.rows,successes);
  const summary=start(),all=[];
  for(const {code,episodes}of packet.rows){
    const folds=training.folds.filter(t=>t.test.includes(code));assert.equal(folds.length,1);
    const [f]=folds;
    assert(!f.donors.includes(code)&&f.hash===digest(f.models));
    const system=new Reliability(validatePrior(f.models));
    const totals=start();
    for(const scene of episodes){
      system.reset();
      for(const {choices}of scene.origins){
        for(const field of readouts){
          const hypotheses=choices.map(({site,local})=>system.read({site,local},field));
          const checks=choices.map((t,i)=>({predicted:hypotheses[i],truth:outcome(t,field),kind:t.kind}));
          assess(totals,field,checks);assess(summary,field,checks);
        }
        system.observe(choices[0]);
      }
    }
    all.push({code,results:Object.fromEntries(readouts.map(field=>[field,
      Object.fromEntries(variants.map(k=>[k,totals[field][k].hits]))]))});
  }
  return {scope:'Prospective alternatives in admitted successes. A split compares choices with different measured effects. Hits are in twelfths. The credit call table also includes ordinary origins without a public credit, requires a unique leader and uses no response to select it.',
    source:training.inputs,summary,all};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=study(read(evidence+'U396a-passages.json.gz'),read(evidence+'U396b-rules.json.gz'));
  const control=read(evidence+'U396b-receptions.json');
  for(const field of readouts){
    for(const k of ['mean','combined','site','local'])
      assert.equal(r.summary[field][k].hits,control.total[k][field].hits);
    console.log(field,variants.map(k=>Math.round(r.summary[field][k].hits/12*100)/100).join(' '));
  }
  save(process.argv[2],r);
}
