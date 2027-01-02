import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './reliability-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U910b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U910b',lesson:'reliability',release:'U910a',before:'U908b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U910b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      projections:calls.reduce((s,t)=>s+t.forecasts,0),
      scores:calls.reduce((s,t)=>s+t.evaluated,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.supported).map(t=>[t.code,t.supported]),[['SS18',1]]);
  assert.equal(output.comparison.added.length,1);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const skill='reliability/compare';
  for(const [k,claim,delta,assessment]of [
    ['previous','compare alternative carriers before isolated preparation',1,'joint dependence'],
    ['parent','require the relevant conditions of availability',1,'inherited contracts alone omit the connection'],
    ['withheld','withhold the computed advice before arbitration',1,'consultation alone fails'],
    ['immediate','compare the suppliers under the enabling condition',1,'currently closed access hides both'],
    ['isolated','allow isolated activation to keep priority',1,'rank cannot affect an uncalled search'],
    ['price','charge for the analysis without its application',1,'no effect of cost alone on progress'],
    ['deferred','price uncertainty in addition to deferring',0,'four actions and fewer developments saved'],
    ['unit','scale the price by disagreement',0,'eleven fewer actions'],
    ['inverted','prefer uncertainty instead',0,'same progress, five extra actions'],
    ['direct','retrieve by effect versus wired calculation',0,'same choices'],
    ['reverse','reverse declarations',0,'same choices']
  ])record('SS18',skill,'SS18','combined',k,claim,delta,assessment);
  for(const target of ['SS05','SS06','SS07','SS08','SS09','SS10','SS18']){
    const prior=get('combined',target);
    if(target!=='SS18')record('SS18',skill,target,'combined','previous','same policy outside source',0,
      'comparison without additional level');
    for(const [arm,claim]of [
      ['broad','apply on any uncertainty'],['broaddeferred','defer on any uncertainty'],
      ['broadisolated','price any uncertainty without deferral'],
      ['gap','apply on any shortage'],['gapdeferred','defer on any shortage'],
      ['gapisolated','price on any shortage without deferral']
    ]){
      const observed=get(arm,target),d=observed.won-prior.won;
      assert(d<=0);
      record('SS18',skill,target,arm,'combined',claim,d,d<0?'loss on development':
        prior.hash===observed.hash?'unchanged commands':'different commands at equal progress');
    }
  }
  const {adverse,interaction,specialization}=control.report.combined;
  assert.equal(interaction.SS18.levels,1);
  assert.equal(specialization.SS18.levels,0);
  Object.assign(output.comparison,{consulted,addressed,interaction,specialization,adverse});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
