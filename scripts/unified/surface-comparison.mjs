// Only previously disclosed admissions. Compare the same initial state,
// resources and earned credit step by step, with and without authority.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {collect} from './factored-results.mjs';
import {read,save,digest,sum} from './harness.mjs';
import {aggregateOnly} from './graduate-test.mjs';
import {subset} from './condition-admissions.mjs';
import {pairing} from './coupling-comparison.mjs';
import {surfaceCounts} from '../../src/gsa/factors/surface-advisor.mjs';

export const surfacePanels={
  intactRenewal:{arms:{U630g:'contactstakes',U640n:'surfacechance'}},
  surfaceFactor:{owner:"itinerary",started:true,arms:{"U640b":"surfacecarry","U640c":"surfaceproof","U640d":"surfacesuffix","U640e":"surfacerenewed","U640f":"surfacechance"}},
  contactFactor:{owner:"contact",started:true,arms:{"U640g":"surfacecarry","U640h":"surfaceproof","U640i":"surfacesuffix","U640j":"surfacerenewed","U640k":"surfacechance"}},
  persistence:{owner:'itinerary',started:true,arms:{U639b:'surfacerecord',U639c:'surfacecarry'}},
  response:{owner:'contact',started:true,arms:{U639d:'surfacerecord',U639e:'surfacecarry'}},
  complete:{arms:{U630g:'contactstakes',U638c:'surfaceobserver',U638b:'surfaceactive'}},
  directions:{owner:'itinerary',arms:{U638d:'surfaceobserver',U638e:'surfaceactive'}},
  contacts:{owner:'contact',arms:{U638f:'surfaceobserver',U638g:'surfaceactive'}}
};
export function verifySurface(t,n,won){
  assert.deepEqual(Object.keys(t).sort(),Object.keys(surfaceCounts()).sort());
  for(const k of Object.values(t))assert(Number.isSafeInteger(k)&&k>=0);
  assert.equal(t.considered,t.proposed+t.absent);
  assert(t.proposed>=t.consultation);
  assert.equal(t.consultation,t.agree+t.protected+t.withheld+t.accepted);
  assert(t.issued<=t.accepted&&t.substituted<=t.issued);
  assert(t.issued+t.bypassed<=t.proposed);
  assert.equal(t.observations,t.outside+t.issued);
  assert(t.observations<=n&&t.observations<=t.considered);
  assert(t.credits<=won&&t.credited<=t.credits&&t.own<=t.credits&&t.credited<=t.forecast);
  assert(t.expected<=t.moved&&t.revised<=t.moved&&t.association<=t.signalled);
  assert(t.credits+t.moved+t.refused+t.lost<=t.observations);
  assert(t.resumed<=t.proposed&&t.signalled<=t.proposed&&t.limited<=t.proposed);
}

export function describeSurface(row,dir,retired){
  if(retired)assert(!row.intents.some(t=>t.relation?.toLowerCase()===retired));
  const t=row.learning.surfaceAdvice;
  const record={code:row.code,won:row.won,levels:row.levels,gestures:row.steps.length,hash:row.hash,
    input:digest([row.opening,row.seed,row.memoryDigest,row.view]),cpuUs:row.cpuUs};
  if(!t)return record;
  verifySurface(t,row.steps.length,row.won);
  const selected=[],guards=[];
  if(t.proposed){
    const {decisions}=read(join(dir,row.code+'.json.gz')).receipt.unified;
    for(const [i,d]of decisions.entries()){
      const question=d.modeling?.question;
      const s=question?.access?.surface;
      if(question?.surfaceReview){
        const review=question.surfaceReview;
        const {incumbent:c}=review,step=row.steps[i],d=question.delivery;
        const mapped=question.referenceFrame?.command;
        const action=mapped?Number(mapped.action_ref.slice(6)):step.action;
        const point=mapped?.data??step.point;
        const retained=c&&c.d===action&&(c.d!==6||c.p[0]===point.x&&c.p[1]===point.y);
        guards.push({at:i+1,...review,...!retained&&{different:true},...retained&&d&&{retained:{
          available:d.available,vote:d.vote,observed:d.witness?.occurred,denied:d.witness?.refused}}});
      }
      if(!s)continue;
      const step=row.steps[i];
      selected.push({at:i+1,level:step.level,command:step.action,point:step.point,
        need:s.need,sites:s.sites,position:s.position,to:s.to,announced:s.length,scope:s.scope,
        resuming:!!s.resumed,terminal:s.terminal,credit:row.reached.includes(i+1),digest:digest(s)});
    }
  }
  assert.equal(selected.length,t.issued);
  assert.equal(selected.filter(t=>t.credit).length,t.own);
  return {...record,t,selected,guards};
}
export function compareSurfaces(root,name){
  assert(Object.hasOwn(surfacePanels,name));
  const {owner,arms,started}=surfacePanels[name];
  const dev=subset('development');
  const active=started&&read('docs/unified/evidence/U637c-surfaces.json.gz').records
    .filter(t=>t.active.steps).map(t=>t.code);
  const roster=(owner?read('docs/unified/evidence/U606b-nominations.json.gz').records
    .filter(t=>t.owner===owner&&(!started||active.includes(t.code))).map(t=>t.code):dev).slice().sort();
  assert(roster.length&&roster.every(c=>dev.includes(c)));
  const runs=[],samples=[];
  let source,fingerprint;
  for(const [tag,edition]of Object.entries(arms)){
    const policy='counted-factored'+edition+(owner?'withoutnomination'+owner:'');
    const dir=join(root,tag+'-development','native',policy);
    const panel=read(join(dir,'panel.json.gz'));
    assert.deepEqual(panel.rows.map(t=>t.code).sort(),roster);
    assert.equal(panel.manifest.policy,policy);
    assert.equal(panel.manifest.view,'native');
    const sample=collect(dir);
    const records=sample.rows.map(t=>describeSurface(t,dir,owner));
    const {finished,won,levels,gestures,cpuUs,undo,reset}=sample.summary;
    let counts;
    if(edition!=='contactstakes'){
      source??=sample.manifest.source;fingerprint??=sample.manifest.fingerprint;
      assert.equal(source,sample.manifest.source);
      assert.equal(fingerprint,sample.manifest.fingerprint);
      counts=records.length===1?records[0].t:aggregateOnly(sample.rows,records.length).surfaceAdvice;
      verifySurface(counts,gestures,won);
      for(const [k,n]of Object.entries(counts))assert.equal(n,sum(records,r=>r.t[k]));
      if(edition==='surfaceobserver')assert.equal(counts.accepted,0);
    }
    samples.push(sample);
    runs.push({tag,policy,source:sample.manifest.source,proof:sample.proof,records,
      finished,won,levels,gestures,cpuUs,undo,reset,counts});
  }
  const pairs=[];
  for(const [i,a]of samples.entries())for(const [j,b]of samples.entries())if(i<j){
    const changes=a.rows.map(x=>pairing(x,b.rows.find(y=>y.code===x.code))).filter(t=>t.first);
    const gains=sum(changes,r=>Math.max(0,r.delta)),losses=sum(changes,r=>Math.max(0,-r.delta));
    assert.equal(gains-losses,b.summary.won-a.summary.won);
    assert.equal(sum(changes,r=>r.gestures),b.summary.gestures-a.summary.gestures);
    pairs.push({left:runs[i].tag,right:runs[j].tag,gains,losses,changes});
  }
  return {name,roster,source,fingerprint,runs,pairs,
    scope:'Disclosed historical admissions, counterfactual interventions and intact control.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,which,target]=process.argv.slice(2);
  const result=compareSurfaces(root,which);
  if(target)save(target,result);
  for(const a of result.runs){
    const t=a.counts;
    console.log(a.tag,a.finished,a.won,a.gestures,t?.proposed,t?.accepted,t?.issued,t?.own);
  }
  for(const p of result.pairs)console.log(p.left,p.right,p.changes.length,p.gains,p.losses);
}
