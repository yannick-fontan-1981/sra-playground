import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Diagnosis } from '../../src/gsa/diagnosis.mjs';
import { evidence, read, save, digest } from './harness.mjs';

const frame=ref=>ref.split(':frame:').at(-1);
const count=(t,k)=>t[k]=(t[k]??0)+1;
export function symptoms(rows){
  const totals={};
  const scenes=[];
  for(const r of rows){
    const d=new Diagnosis();
    let scene;
    assert.equal(digest(r.decisions),r.audit);
    for(const [i,j]of r.decisions.entries()){
      const e=j.exchange,q=j.receipt;
      assert.equal(e.seq,q.seq);
      const start=i===0||r.decisions[i-1].receipt.credit;
      if(start){
        scene={code:r.code,offset:i,actions:0,alerts:{},first:{}};
        scenes.push(scene);
        d.boundary();
      }
      const alerts=d.observe({trial:e,credit:q.credit,changed:q.changed,outcome:q.outcome,
        from:frame(e.source),to:frame(q.after),after:q.after,review:q.subscribers.world});
      for(const a of alerts){
        count(totals,a.reason);
        count(scene.alerts,a.reason);
        scene.first[a.reason]??=a.details.seq;
      }
      ++scene.actions;
      scene.credit=q.credit;
      if(q.credit)scene.method=e.strategy;
      if(q.subscribers.world?.diagnosis){
        const live=q.subscribers.world.diagnosis.filter(a=>a.details.seq!=null);
        assert.deepEqual(live,alerts);
      }
    }
  }
  const strata={};
  for(const label of ['blocked','credited']){
    const cohort=scenes.filter(s=>s.credit===(label==='credited'));
    const withSymptom={};
    for(const s of cohort)for(const k of Object.keys(s.alerts))count(withSymptom,k);
    strata[label]={n:cohort.length,withSymptom};
  }
  return {totals,strata,scenes};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [source='U43-native',target='U44-review']=process.argv.slice(2);
  const archive=read(evidence+source+'-runs.json.gz');
  const results={source,trajectories:digest(archive.rows.map(r=>r.hash)),...symptoms(archive.rows)};
  console.log(results.totals,results.strata);
  if(process.argv.includes('--write'))save(evidence+target+'.json',results);
  else assert.deepEqual(results,read(evidence+target+'.json'));
}
