import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './revival-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U912b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U912b',lesson:'revival',release:'U912a',before:'U911b',affected:[]});
  const paired=read('docs/unified/evidence/U912b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      offers:calls.filter(t=>t.applied).length,
      tests:calls.reduce((s,t)=>s+t.queries,0),issued:calls.filter(t=>t.issued).length,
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
  const {adverse,interaction,effects,transfer,harmful,terminal}=control.report.combined;
  const token='revival/propose';
  for(const target of Object.keys(effects)){
    const r=effects[target];
    for(const [arm,claim]of [
      ['previous','without reintroduction'],
      ['parent','inherited profiles only'],['direct','direct criterion'],
      ['withheld','withhold the conclusion'],['single','weaken repetition only'],
      ['early','remove the concurrent demand'],['earlydirect','remove demand with direct criterion'],
      ['earlywithdrawn','remove demand and pay without using the proposed change'],
      ['earlysimple','relax both conditions']
    ]){
      const diff=r[arm].won-r.combined.won;
      const assessment=diff>0?'additional levels on a development case with relaxed conditions':
        diff<0?'lost levels on a development case':!r[arm].calls.length&&!r.combined.calls.length?
          'no demand':'equal progress, check search and validation cost';
      record('SS18',token,target,arm,'combined',claim,diff,assessment);
      output.links.at(-1).reverse='N3 need for a scoped inquiry supplied, persistence across episodes untested';
    }
    const strict=r.combined.won,one=r.single.won,always=r.early.won,both=r.earlysimple.won;
    Object.assign(interaction[target],{relaxation:{strict,one,always,both,levels:both-one-always+strict}});
  }
  // Preserve both cost and conditional effects measured against the same
  // unrestricted threshold. A positive development case is still exposed.
  for(const target of ['SS09','SS18']){
    const r=effects[target];
    record('SS18',token,target,'earlysimple','early','one episode contrast rather than two',
      r.earlysimple.won-r.early.won,'valid only without the duty trigger');
  }
  Object.assign(output.comparison,{consulted,addressed,interaction,adverse,terminal,harmful,transfer});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
