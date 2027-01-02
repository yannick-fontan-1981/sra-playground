import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './bearer-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U904b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U904b',lesson:'bearers',release:'U904a',before:'U902b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U904b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      scores:calls.reduce((s,t)=>s+t.evaluated,0),issued:calls.filter(t=>t.issued).length,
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
  const roles='embodiment/relation',material='substitution/resource';
  const lines=[
    [roles,'nomembership','retell the difference between a visible mark and a role',1,'needed together with other instruction'],
    [roles,'uncorrected','review the first membership count',1,'same first movement then a different participant'],
    [roles,'appearance','require a geometric explanation in addition to matching hues',0,'untested specificity beyond this example'],
    [roles,'unordered','keep identities of equivalent material stable',0,'one fewer contradicted forecast on the same trajectory'],
    [roles,'moving','keep the correspondence when an object becomes stationary',0,'protects forecasting only'],
    [material,'nomaterial','relieve an occupied member by using an alternate support',1,'identity correction alone does not suffice'],
    [material,'previous','two additional teachings on the earlier course',1,'joint transmission'],
    [material,'reduced','retain the full course against seven clauses',0,'reduced course sufficient here'],
    [material,'direct','factor as service queries',0,'the same deduction can be programmed directly'],
    [material,'parent','publish specialized service attributes',1,'missing the enriched link'],
    [material,'withheld','pass through the computed service',1,'suppressed after retrieval'],
    [material,'unused','use the returned service to estimate alternatives',1,'found without use in control'],
    [material,'withoutloan','allow a provisional member to stand in for a support',1,'other material not sufficient'],
    [material,'withoutobject','allow a movable support before further handoffs',1,'unable to establish first alternative'],
    [material,'one','require distinct occupants in the heuristic alone',0,'simulation still enforces separate occupancy'],
    [material,'nocontact','value approach from a possible contact side',1,'distance from the material alone insufficient'],
    [material,'together','defer activating the whole set while a substitute is possible',0,'cost of an earlier unsuccessful trial'],
    [material,'uniform','convert service units to spatial extent',1,'insufficient ranking under the budget'],
    [material,'unreserved','reserve the independent service when a different one still needs a hand',1,'earlier completion would occupy a needed member'],
    [material,'constant','reassess the partner of the comparison within a projected state',1,'first service alone exhausts the account'],
    [material,'temporary','distinguish a loan from a permanent substitute during ranking',0,'no credit effect of this partial change'],
    [material,'uncounted','charge a pending independent support before release',1,'a changed ranking can exhaust the account']
  ];
  for(const [term,k,claim,delta,assessment]of lines)
    record('SS18',term,'SS18','combined',k,claim,delta,assessment);
  for(const term of [roles,material])for(const target of ['SS05','SS06','SS07','SS08','SS10'])
    record('SS18',term,target,'combined','previous','outside source',0,
      term===roles?'no committed membership change':'no profile consulted');
  const {components,interaction:admission}=control.report.combined;
  assert.equal(components.SS18.effect,1);
  Object.assign(output.comparison,{consulted,addressed,admission,components});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
