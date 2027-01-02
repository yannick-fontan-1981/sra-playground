import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './admission-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U908b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U908b',lesson:'admission',release:'U908a',before:'U906b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U908b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      scores:calls.reduce((s,t)=>s+t.evaluated,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.called).map(t=>[t.code,t.called]),[['SS18',3]]);
  assert.equal(output.comparison.added.length,2);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const roles='occupancy/disambiguate',movement='correspondenceAccess/stage';
  for(const [label,k,claim,delta,assessment]of [
    [roles,'uncounted','recover the latent participants with the route service present',1,'joint dependence'],
    [movement,'ordinary','use the indirect regions after revising membership',1,'membership alone stalls'],
    [roles,'orientation','retain accessibility as a way to orient the appearance',1,'otherwise tied'],
    [roles,'inverse','invert the preference at equal linked controls',1,'first displacement fails to ground the account'],
    [roles,'palettes','require an independent occurrence before proposing a control convention',1,'unused readings leave no room to begin'],
    [movement,'unordered','retain the precedence between receipts',1,'no command at this opening without precedence'],
    [movement,'unchanged','permit another position of the same instrument',1,'a fixed position leaves no complete hypothesis'],
    [movement,'constant','allow an adverse observation to revise joint interaction',1,'repeats the refused action otherwise'],
    [movement,'together','supply joint interaction from the opening',0,'the assumption saves seven actions here'],
    [movement,'direct','compare lookup by effect with equally informed direct calculation',0,'same proposals and observations'],
    [movement,'reverse','permute declarations',0,'same trajectory'],
    [movement,'parent','remove the specialized profile attributes',1,'membership already affected upstream'],
    [movement,'withheld','inhibit the answers after computing them',1,'the presence of a query alone cannot help'],
    [movement,'discharged','reassess a held duty',0,'same commands for an additional charge'],
    [movement,'unit','weigh displacements',0,'one more action but less planning effort'],
    [movement,'landing','account for the service needed after arrival',0,'more search without that account'],
    [movement,'proximity','value the approach to change the support',0,'more search without that account'],
    [movement,'first','defer an independent activation',0,'six extra gestures if activated first']
  ])record('SS18',label,'SS18','combined',k,claim,delta,assessment);
  for(const target of ['SS05','SS06','SS07','SS08','SS09','SS10']){
    for(const [label,k]of [[roles,'uncounted'],[movement,'ordinary']])
      record('SS18',label,target,'combined',k,'outside source, other service retained',0,
        'no incremental level, no proof of transfer');
    const prior=get('combined',target);
    for(const [arm,claim]of [['broad','treat any separation as a demand'],
      ['broadparent','inspect any separation with inherited profiles'],
      ['price','pay the assessment on broad proposals while keeping ordinary priorities']]){
      const observed=get(arm,target),d=observed.won-prior.won;
      assert(d<=0);
      record('SS18',movement,target,arm,'combined',claim,d,d<0?'loss on development':
        prior.hash===observed.hash?'unchanged commands':'different commands at equal progress');
    }
  }
  const {adverse,interaction:admission,specialization}=control.report.combined;
  assert.equal(admission.SS18.levels,1);
  assert.equal(specialization.SS18.levels,1);
  Object.assign(output.comparison,{consulted,addressed,admission,specialization,adverse});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
