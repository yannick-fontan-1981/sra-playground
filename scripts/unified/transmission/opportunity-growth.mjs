import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './opportunity-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U906b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U906b',lesson:'opportunity',release:'U906a',before:'U904b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U906b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      scores:calls.reduce((s,t)=>s+t.evaluated,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.called).map(t=>[t.code,t.called]),[['SS18',1]]);
  assert.equal(output.comparison.added.length,1);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const term='opportunity/provision';
  const lines=[
    ['previous','compare a pending use to an inquiry',1,'one more admitted level'],
    ['reduced','retain the full course against eight clauses',0,'eight suffice on this departure'],
    ['parent','publish specialized effect and duration',1,'inherited terms leave the dependency open'],
    ['withheld','allow the query result',1,'computing the proposal alone does not help'],
    ['unused','rank the simulated states',1,'publication without use is insufficient'],
    ['release','keep the remaining destination after provision',1,'premature release changes the third action'],
    ['exchangeable','count simultaneous obligations',1,'assuming all members are needed strands the service'],
    ['direct','compose the estimate by effect',0,'direct with the same knowledge agrees'],
    ['reverse','vary declaration order',0,'rank order intact'],
    ['soft','allow only a weak preference',0,'fewer developments but more gestures and work units'],
    ['goal','value the beneficiary alone after the same discovery',0,'same progress with more actions'],
    ['nearest','consider the closest destination without inferring the use',0,'same progress with more actions'],
    ['unfiltered','check competitive feasibility before search',0,'no saving needed at this origin']
  ];
  for(const [k,claim,delta,assessment]of lines)
    record('SS18',term,'SS18','combined',k,claim,delta,assessment);
  for(const target of ['SS05','SS06','SS07','SS08','SS10']){
    record('SS18',term,target,'combined','previous','outside source',0,
      'no specialized call and no incremental level');
    record('SS18',term,target,'combined','nearest','compare closest goal',0,
      get('nearest',target).hash===get('combined',target).hash?'same trajectory':'different actions at equal score');
  }
  record('SS18',term,'SS07','unfiltered','combined','inspect an impossible walking demand',-1,
    'an unnecessary check prevents a later observation');
  record('SS18',term,'SS07','combined','unfiltered','test supply before investigating',1,
    'restoration only, prior course already successful');
  const {failure,interaction:admission}=control.report.combined;
  assert.equal(admission.SS18.levels,1);
  Object.assign(output.comparison,{consulted,addressed,admission,failure});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
