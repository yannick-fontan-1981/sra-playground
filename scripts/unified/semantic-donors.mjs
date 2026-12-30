// Measure alternative outcomes only in separate donor inputs. This
// stream is never provided to the player or to a held-out local learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved,stream} from './semantic-choice-audit.mjs';
import {successes} from './admitted-games.mjs';
import {digest,evidence,matchSet,read,save} from './harness.mjs';
import {evaluate,fit} from './semantic-subsets.mjs';

export function interventions(inputs){
  matchSet(inputs.map(x=>x.source),successes);
  const data=[];
  for(const item of inputs){
    const rows=[];
    stream(item,true,({options})=>{
      for(const t of options)rows.push({menu:[t.claims.map(({path})=>[path])],after:t.outcomes});
    },true);
    data.push({code:item.source.code,source:item.trace.proof,rows});
  }
  return {data,proof:digest(data)};
}
const prefix=[0,1,3,7,15,31];
export function compareDonors(record,all,bank){
  assert.equal(record.proof,digest(record.data));
  assert.equal(all.proof,digest(all.data));
  matchSet(record.data,successes);matchSet(all.data,successes);
  for(const {code,source,rows}of record.data){
    const expanded=all.data.find(t=>t.code===code);
    assert.equal(expanded.source,source);
    let j=0;
    for(const row of rows){
      assert.deepEqual(expanded.rows[j].after,row.after);
      for(const claims of row.menu){
        assert.deepEqual(expanded.rows[j++].menu[0],claims.map(([path])=>[path]));
      }
    }
    assert.equal(j,expanded.rows.length);
  }
  const priors=fit(all.data,bank);
  priors.exposures=all.proof;
  const alignment=priors.folds.map(({models},i)=>{
    const projected=models.filter(t=>prefix.includes(t[1]))
      .map(([root,k,values,...rest])=>JSON.stringify([[...root,...values],...rest]));
    const fixed=bank.folds[i].models.map(v=>JSON.stringify(v));
    const shared=new Set(fixed);
    return {projected:projected.length,historical:fixed.length,
      same:projected.filter(v=>shared.has(v)).length};
  });
  assert(alignment.every(t=>t.projected===t.historical&&t.same===t.historical));
  const report=evaluate(record,bank,priors);
  report.exposures=all.proof;report.alignment=alignment;
  report.scope+=' All donor interventions, including alternatives, are available for pretraining. Each withheld world uses only its own selected operations after prediction.';
  return {priors,report};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='extract'){
    const data=interventions(approved());
    save(process.argv[3],data);
    console.log(data.data.length,data.data.reduce((s,t)=>s+t.rows.length,0),data.proof);
  }else{
    const {priors,report}=compareDonors(read(process.argv[2]),read(process.argv[3]),read(evidence+'U354a-branches.json.gz'));
    save(process.argv[4],priors);save(process.argv[5],report);
    console.log(JSON.stringify(report.alignment));
    for(const [k,q]of Object.entries(report.overall))console.log(k,q.comparisons,+q.top.toFixed(2),
      +q.bestTerminal.toFixed(2),q.ties,q.decisive,q.errors,+(q.probabilityCost/q.reviewed).toFixed(6),JSON.stringify(report.differences[k]));
  }
}
