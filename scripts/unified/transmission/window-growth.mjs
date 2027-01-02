import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './window-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U901b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U901b',lesson:'windows',release:'U901a',before:'U900b',affected:['SS08','SS18']});
  const paired=read('docs/unified/evidence/U901b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.offers.length&&t.offers.every(o=>o.selected?.length)).length,
      scores:calls.reduce((s,t)=>s+t.evaluations,0),issued:calls.filter(t=>t.issue).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.called).map(t=>[t.code,t.called]),[['SS18',1]]);
  assert.equal(output.comparison.added.length,2);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const duration='sequenceOfAccess/windows',inverse='antecedent/geometry',
    partial='attainment/restorable',visibility='visibility/accumulate';
  for(const [source,term,target,test,against,claim,delta,assessment]of [
    ['SS18',duration,'SS18','combined','previous','sequential access and its means',1,'the new pair benefits from prior lessons'],
    ['SS18',duration,'SS18','only','alone','two new concepts alone',0,'no access to the second demand'],
    ['SS18',duration,'SS18','combined','notemporal','allow a sequence of conditions',1,'second level'],
    ['SS18',duration,'SS18','combined','concurrent','use the inferred precedence',1,'simultaneous request leaves no continuation'],
    ['SS18',duration,'SS18','combined','parent','publish enriched premises',1,'inherited profile cannot bind the effort'],
    ['SS18',duration,'SS18','combined','withheld','keep the retrieved services',1,'loss despite agreement on the first need'],
    ['SS18',duration,'SS18','combined','direct','use an index for the same hypotheses',0,'equal choices, extra expense'],
    ['SS18',inverse,'SS18','combined','noantecedent','reconstruct a possible inverse placement',1,'without the antecedent the remote support is unresolved'],
    ['SS18',inverse,'SS18','combined','cheapest','keep two alternatives at most',1,'one candidate changes a command before the passage'],
    ['SS18',inverse,'SS18','combined','nohandling','include the approach to the useful contact',1,'spatial distance alone fails'],
    ['SS18',partial,'SS18','combined','nocredit','retain partial satisfaction from the previous course',2,'earlier loss prevents testing a second mechanism'],
    ['LS19+LS20',visibility,'SS18','combined','immediate','retain surface polarity during occlusion',1,'manual horizontal adaptation to a surface property'],
    ['LS19+LS20',visibility,'SS18','combined','novisibility','withdraw the prior visibility lesson',1,'agreement of the same local acts through the incorrect forecast'],
    ['SS18',duration,'SS05','combined','indiscriminate','charge monitoring only when it can support a project',2,'prevent resource exhaustion under a wider intervention, equal to previous'],
    ['SS18',duration,'SS07','combined','indiscriminate','limit tracking to a live project',1,'prevent resource exhaustion under a wider intervention, equal to previous'],
    ['SS18',partial,'SS08','combined','persistent','let apparent common movement expire on separation',0,'recovers two commands, no credit'],
    ['SS18',partial,'SS08','combined','nocontact','use short-lived contact while still in force',0,'no benefit over ignoring contact here'],
    ['SS18',duration,'SS10','combined','previous','search for obligations under mutually opposed conditions',0,'no need triggered, unchanged outcome']
  ])record(source,term,target,test,against,claim,delta,assessment);
  // One shared clause, two historical inputs. Neither contrast
  // separates the marginal contribution of one of the sources.
  const genealogy=read('docs/unified/evidence/U857a-visibility.json.gz').result.cases
    .filter(t=>t.fresh.some(q=>q.matched===true)&&t.fresh.some(q=>q.matched===false)&&
      t.review.some(q=>t.fresh.some(a=>a.at<q.at&&a.level===q.level)))
    .map(t=>t.code).sort();
  assert.deepEqual(genealogy,['LS19','LS20']);
  for(const link of output.links)if(link.token===visibility){
    link.origin=genealogy.join('+');
    link.sources=genealogy;
    link.decomposable=false;
  }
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
