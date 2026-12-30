import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,save} from './harness.mjs';
import {study,training,holdout,seeds} from './future-scenes.mjs';
const arms=['active','immediate','noRead','noReview','noPreparation','noCharge'];
export function evaluate(reserved=false){
  const rows=[];
  for(const kind of reserved?holdout:training)
    for(const seed of reserved?seeds:[0])for(const arm of arms)rows.push(study(kind,seed,arm));
  const summary={};
  for(const arm of arms){
    const entries=rows.filter(t=>t.arm===arm);
    const forecasts=entries.filter(t=>t.report.verdict==='projected');
    const rejected=forecasts.filter(t=>!t.solved);
    if(arm!=='noCharge')assert.deepEqual(rejected,[]);
    for(const t of forecasts)if(t.solved&&arm!=='noCharge')
      assert.equal(Math.max(...t.outcomes.map(g=>g.cost)),t.price);
    summary[arm]={situations:entries.length,proposed:forecasts.length,
      falsePositive:rejected.length,solved:forecasts.length-rejected.length,
      open:entries.filter(t=>t.report.verdict==='open').length,
      cuts:entries.filter(t=>t.report.verdict==='budget').length,
      revisions:entries.reduce((n,t)=>n+t.report.rounds.length-1,0),
      maxNodes:Math.max(...entries.map(t=>t.report.cost.nodes)),
      maxPredictions:Math.max(...entries.map(t=>t.report.cost.predictions))};
  }
  return {reserved,hash:digest(rows),summary,rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [phase,path]=process.argv.slice(2);
  assert(['development','reserved'].includes(phase));
  const report=evaluate(phase==='reserved');
  save(path,report);console.log(report.hash,report.summary);
}
