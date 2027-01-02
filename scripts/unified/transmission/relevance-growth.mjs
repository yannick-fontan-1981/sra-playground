import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './relevance-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U913b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U913b',lesson:'relevance',release:'U913a',before:'U912b',affected:['SS09','SS18']});
  const paired=read('docs/unified/evidence/U913b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      offers:calls.filter(t=>t.applied).length,
      tests:calls.reduce((s,t)=>s+t.queries,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.supported).map(t=>[t.code,t.supported]).sort(),[['SS09',3],['SS18',2]]);
  assert.equal(output.comparison.added.length,1);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const {adverse,interaction,effects,evidence,terminal,cost}=control.report.combined;
  const token='usefulness/relevance';
  for(const target of Object.keys(effects)){
    const r=effects[target];
    for(const [arm,claim]of [
      ['previous','reopen by local shortage relative to simultaneous demand only'],
      ['parent','supply the qualifying properties'],['direct','indexed rather than direct'],
      ['withheld','use the conclusion'],['repeat','allow a single discriminating reading'],
      ['contact','use the measured rather than unit contact'],['less','use the measured rather than a smaller area'],
      ['more','use the measured rather than a greater area'],['interest','exclude opportunities without a static shortage'],
      ['differential','no requirement of immediate movement toward an input'],
      ['parallel','require shortage rather than an opportunity for a simultaneous effect'],
      ['recurrent','prefer shortage over immediate movement or repeated prior'],
      ['geometry','count contact hazards'],['anywhere','suppress unmotivated proposals'],
      ['nomemory','include reintroduction of the missing property']
    ]){
      const diff=r.combined.won-r[arm].won;
      const assessment=diff>0?'additional levels on a development case':
        diff<0?'lost levels on a development case':!r[arm].calls.length&&!r.combined.calls.length?
          'no demand':'equal progress, check search and validation cost';
      record('SS18',token,target,'combined',arm,claim,diff,assessment);
      output.links.at(-1).reverse='N3 scope of a projected law, autonomous acquisition of this relevance rule untested';
    }
  }
  Object.assign(output.comparison,{consulted,addressed,interaction,adverse,evidence,terminal,cost});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
