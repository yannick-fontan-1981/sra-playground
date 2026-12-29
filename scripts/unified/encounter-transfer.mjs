// Transpose learned questions across operation types as well as source
// families. Drop non-comparable origins before scoring, never before
// prediction. An arm may not see a target-family example in any channel.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {successes} from './admitted-games.mjs';
import {read,save,digest,evidence,matchSet} from './harness.mjs';
import {readEffect,effects,summarise,learn,projections} from '../../src/gsa/factors/encounter-effects.mjs';

const methods=['uniform','site','local','context','mean','narrow','wide','agreement'];
const angles=['address','approach','activate'];
const filters={all:()=>true,points:t=>t.input==='address',indirect:t=>t.input!=='address'};
const init=()=>Object.fromEntries(effects.map(k=>[k,Object.fromEntries(methods.map(m=>[m,
  {choices:0,questions:0,hits:0,only:0,certain:0,wrong:0}]))]));
function add(x,y){
  for(const k of effects)for(const m of methods)for(const [f,n]of Object.entries(y[k][m]))x[k][m][f]+=n;
}
function evaluate(rows,prior){
  const scores=init();
  for(const group of rows){
    if(group.length<2)continue;
    for(const k of effects){
      const forecast=group.map(({site,local,context})=>projections(prior,{site,local,context},k));
      const options=group.map((r,i)=>({record:forecast[i],y:readEffect(r,k)})).filter(t=>t.y!=null);
      if(!options.some(t=>t.y)||!options.some(t=>!t.y))continue;
      assert(options.length<=4);
      for(const m of methods){
        const value=r=>m==='uniform'?.5:r.record[m];
        const top=Math.max(...options.map(value));
        const chosen=options.filter(t=>Math.abs(top-value(t))<1e-9);
        const right=chosen.filter(t=>t.y).length,stats=scores[k][m];
        stats.choices+=options.length;stats.questions++;stats.hits+=12*right/chosen.length;
        stats.only+=+(chosen.length===1&&right===1);
        stats.certain+=+(chosen.length===right);
        stats.wrong+=+(right===0);
      }
    }
  }
  return scores;
}
export function transfer(packet,bank){
  assert.equal(packet.proof,digest(packet.rows));
  matchSet(packet.rows,successes);
  const prepared=packet.rows.map(t=>{
    const groups=t.episodes.flat();
    const sources=Object.fromEntries(Object.entries(filters).map(([k,f])=>[k,summarise(groups.map(a=>a.filter(f)))]));
    return {code:t.code,groups,sources};
  });
  const folds=[],results=[],groups={};
  for(const {train,test}of bank){
    const entries=prepared.filter(t=>train.includes(t.code)),donors=entries.map(t=>t.code);
    assert(donors.every(k=>!test.includes(k)));
    const models=Object.fromEntries(Object.keys(filters).map(k=>[k,learn(entries.map(t=>t.sources[k]))]));
    folds.push({donors,test,models:models.all,hash:digest(models.all)});
    for(const row of prepared.filter(t=>test.includes(t.code))){
      const angleResults={};
      for(const mode of [...angles,'all']){
        const cases=row.groups.map(q=>q.filter(t=>mode==='all'||t.input===mode)).filter(t=>t.length>=2);
        if(!cases.length)continue;
        const arms=groups[mode]??={};
        const totals=angleResults[mode]={};
        for(const [name,prior]of Object.entries(models)){
          const r=evaluate(cases,prior);
          add(arms[name]??=init(),r);
          totals[name]=Object.fromEntries(effects.map(k=>[k,[r[k].uniform.hits,r[k].mean.hits,r[k].mean.questions]]));
        }
      }
      results.push({code:row.code,scores:angleResults});
    }
  }
  matchSet(results,successes);
  const contrasts={};
  for(const [mode,arm]of Object.entries(groups)){
    const view=contrasts[mode]={};
    for(const field of effects){
      const s=view[field]={};
      for(const name of Object.keys(arm)){
        const pairs=results.flatMap(t=>t.scores[mode]?[t.scores[mode][name][field]]:[]);
        s[name]={measured:pairs.filter(t=>t[2]>0).length,up:pairs.filter(t=>t[1]>t[0]).length,down:pairs.filter(t=>t[1]<t[0]).length};
      }
    }
  }
  return {lessons:{inputs:packet.proof,folds},report:{scope:'Development only. Exclude each source family before ranking proposals. Compare training on point interventions only, indirect interventions only, and both. One score unit is one twelfth of a correct choice. The predicted effect is a question, including loss and remote activity. No terminal probability, autonomous solve or causal attribution is inferred.',
    source:packet.proof,groups,contrasts,results}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {report,lessons}=transfer(read(evidence+'U400a-encounters.json.gz'),read(evidence+'U28-bank.json.gz').cohorts);
  save(process.argv[2],report);save(process.argv[3],lessons);
  for(const [kind,r]of Object.entries(report.groups))for(const k of ['inside','remote','novel','credit','defeat']){
    const unit=n=>Math.round(n.hits/12*100)/100;
    console.log(kind,k,r.all[k].mean.questions,unit(r.all[k].uniform),unit(r.points[k].mean),unit(r.indirect[k].mean),unit(r.all[k].mean));
  }
}
