import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './survey-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U911b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U911b',lesson:'survey',release:'U911a',before:'U910b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U911b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      projections:calls.reduce((s,t)=>s+t.forecasts,0),
      scores:calls.reduce((s,t)=>s+t.evaluated,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.supported).map(t=>[t.code,t.supported]),[['SS06',7],['SS07',1],['SS08',4],['SS09',1],['SS10',8],['SS18',3]]);
  assert.equal(output.comparison.added.length,2);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const {adverse,interaction,specialization,verified,effects}=control.report.combined;
  const overlay='overlay/retain',proof='sufficiency/reason';
  for(const [arm,question]of [
    ['previous','joint instruction'],
    ['certified','preserve hidden roles under coverage'],
    ['unpaid','withhold both new forms before composition'],
    ['direct','wire both calculations directly'],
    ['reverse','reverse their declarations']
  ])record('SS18',overlay,'SS18','combined',arm,question,0,
    effects.SS18[arm].first?'different recognition and abstention before action':'same choices');
  for(const target of Object.keys(effects)){
    const r=effects[target];
    for(const [arm,claim]of [
      ['retained','compute without a bound'],['parent','request through inherited profiles only'],
      ['direct','replace both indexed judgments by their direct functions'],
      ['evidence','require witnesses rather than a decision'],
      ['projected','charge for checking the certificate with enumeration'],
      ['withheld','charge for the advice and then set it aside']
    ]){
      const diff=r[arm].won-r.combined.won;
      assert(diff<=0);
      const count=verified.filter(v=>v.code===target).length;
      const assessment=diff?'loss before first action':!count?'no demand':
        'equal performance, inspect total cost including the changed search';
      record('SS18',proof,target,arm,'combined',claim,diff,assessment);
      const link=output.links.at(-1);
      link.reverse=count?'N3 supplied service substitution, verified against predictions':
        'N3 not requested';
      link.links=verified.filter(v=>v.code===target).map(v=>({at:v.at,level:v.level,
        reason:v.reason,avoided:v.alternative}));
    }
    assert.equal(interaction[target].levels,0);
    assert.equal(specialization[target].levels,0);
  }
  Object.assign(output.comparison,{consulted,addressed,interaction,specialization,adverse,verified});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
