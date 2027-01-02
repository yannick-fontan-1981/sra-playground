import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {prices} from './attainment-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U900b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U900b',lesson:'attainment',release:'U900a',before:'U898b',affected:['SS08','SS18']});
  const paired=read('docs/unified/evidence/U900b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=prices(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      scores:calls.reduce((s,t)=>s+t.evaluations,0),issued:calls.filter(t=>t.issue).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.called).map(t=>[t.code,t.called]),[['SS08',2],['SS18',2]]);
  assert.equal(output.comparison.added.length,1);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(prices(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const term='attainment/restorable';
  for(const [target,test,against,claim,delta,assessment]of [
    ['SS18','combined','previous','apply partial satisfaction to joint effects',1,'first continuation, budget still binding one level later'],
    ['SS18','only','alone','issue one standalone proposition',1,'no interaction required with the other 49 lessons'],
    ['SS18','combined','parent','publish executable specializations',1,'no complete chain in parent-only control'],
    ['SS18','combined','withheld','connect the derived preference to search',1,'the proof alone does not change the order'],
    ['SS18','combined','creditless','charge the evaluations without applying the score',1,'no continuation without a search preference'],
    ['SS18','combined','nomemory','retain evidence beyond one step',1,'resumption after reducing five coupling hypotheses to two'],
    ['SS18','combined','fixed','value partial obligations in both spatial dimensions',1,'sensitive to the scale, no universality of this tariff established'],
    ['SS18','combined','direct','use profiles rather than a supplied conjunction',0,'the direct implementation reproduces this trajectory'],
    ['SS08','combined','previous','infer a risk from two bodies moving together',0,'activation, two actions lost on the open level, contact may explain the movement'],
    ['SS08','every','previous','use partial satisfaction without evidence of risk',-2,'two lost levels on this admission'],
    ['SS08','single','previous','admit a change to one actor only',-2,'a single displacement is insufficient'],
    ['SS10','combined','previous','keep movement valuation conditional',0,'trajectory preserved without a query'],
    ['SS10','every','previous','always value partial completion',-1,'one lost level on this admission']
  ])record('SS18',term,target,test,against,claim,delta,assessment);
  const admission=control.report.combined.interaction;
  Object.assign(output.comparison,{consulted,addressed,admission});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
