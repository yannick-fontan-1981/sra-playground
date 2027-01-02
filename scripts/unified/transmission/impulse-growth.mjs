// Examiner. Extend U878 without replacing the earlier clues or counting
// unobserved later levels as independently confirmed analogies.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {auditSet} from './cross-readings.mjs';
import {snapshot} from './growth-inventory.mjs';
import {contrastOf} from './impact.mjs';
import {describe,verify} from './audit.mjs';

const root='docs/unified/evidence/';
const take=k=>read(root+k+'.json.gz');
const unique=t=>[...new Set(t)].sort();
export const asset=root+'U890b-growth.json.gz';
export function growth(){
  const classic=take('U878b-cross'),prior=take('U888b-growth').extra;
  assert.equal(digest(take('U888b-general').items.filter(t=>t.arm==='active').map(t=>t.result.hash)),
    digest(prior.cohort.results.map(t=>t.commands)));
  const now=auditSet('U890b','impulses');
  const extra=snapshot('U890a',now.source,'U890b',take('U836b-affinities'),now,classic);
  for(const k of ['catalog','declared'])assert.equal(digest(extra[k]),digest(prior[k]));
  const continued=extra.cohort.results.filter((t,i)=>t.commands===prior.cohort.results[i].commands);
  const changed=extra.cohort.results.filter(t=>!continued.includes(t));
  assert.deepEqual(changed.map(t=>t.id),['AS66']);
  const old=classic.input.baseline.open;
  const inverse=classic.openings.map(t=>{
    const first=old.find(r=>r.code===t.code),end=now.open.find(r=>r.code===t.code);
    const current=now.starts.find(r=>r.code===t.code);
    if(!end)assert.equal(current.won,current.levels);
    return {id:t.id,origin:classic.version,previous:first.closing,code:t.code,question:t.inference.service,
      former:first.level,at:end?.level??null,after:end?.closing??null,
      observed:end?{left:end.end.left,asked:end.outcomes.asked,selected:end.outcomes.selected}:null,
      trajectory:current.seal,closed:!end};
  });
  assert.deepEqual(unique(inverse.filter(t=>!t.closed).map(t=>t.code)),unique(now.open.map(t=>t.code)));
  const control=take('U890b-cases');
  verify(control);
  assert.equal(control.index.source,now.source);
  const get=(arm,code)=>control.items.find(t=>t.arm===arm&&t.result.code===code).result;
  const applications=now.starts.filter(t=>t.course.includes('reception'));
  assert.deepEqual(applications.map(t=>t.code),['AS66']);
  const example=applications[0];
  assert(example.rows.every(r=>r.methods.length===1));
  const paths=unique(example.rows.map(r=>r.methods[0].id));
  const declared=now.starts.filter(t=>t.course.includes('cadence')).map(t=>t.code);
  // Relying on the permission proof would miss the temporal condition
  // used after admission. Inspect the prospective realization as well.
  assert.deepEqual(declared,[]);
  const consulted=['combined','ancestor','withheld','prescribed','reorder','seats'].map(arm=>{
    const t=get(arm,'AS66');
    const rows=t.events.flatMap((e,i)=>{
      const a=e.proof.acquisition,l=a?.link;
      if(!a?.program)return [];
      return [{at:i+1,level:t.steps[i]?.level??null,queried:!!l,supported:l?.supported??null,
        selected:l?.selected??[],computed:l?.suppressed??null,
        applied:!!a.realized,drift:a.realized?.law.drift??null,transmit:a.realized?.law.transmit??null}];
    });
    return {arm,won:t.won,rows};
  });
  const declaration=label=>now.declarations.rows.find(t=>t.label===label);
  const links=[];
  for(const [origin,label,target,arm,claim,delta]of [
    ['U855','continuation/free-space','AS66','elementary','repeat a displacement until bounded',9],
    ['U855','continuation/free-space','DAME','elementary','allow motion beyond an intermediate point',4],
    ['U884','impression/receive','AS66','material','an attribute acquired on a crossing can persist',5],
    ['U884','impression/receive','DAME','material','read the new property at the next available event',3],
    ['U856','encounter/project','AS66','time','count an independent effect while crossing',7],
    ['U874','synchrony/common','AS66','individual','assess distinct destinations under the same input',6],
    ['AS66','reception/enclose','CONN','rhythm','no contribution on the covered series',0],
    ['AS66','cadence/nested','SC25','seats','no contribution on an inscription task',0],
    ['AS66','cadence/nested','DAME','seats','the active route already predicts contact',0]
  ]){
    const card=declaration(label),base=get('combined',target),ref=get(arm,target);
    assert(card?.active);
    const before=prior.declarations.find(t=>t.label===label);
    if(before)assert.equal(before.version,card.version);
    assert.equal(base.won-ref.won,delta);
    if(!delta)assert.equal(base.hash,ref.hash);
    links.push({id:'L'+(28+links.length),origin,token:label,target,claim,
      version:card.version,parent:card.definition.parent,provided:'explicit',independent:false,
      reverse:'N3 untested',links:[],conditionalUse:delta?'supplied operation linked to a new domain':'no change',
      baseline:base.hash,spent:describe([base]).spent,
      contrasts:[{arm,delta,first:contrastOf(base,ref).first??null,
        trajectory:ref.hash,spent:describe([ref]).spent}]});
  }
  const source=control.report.combined.source;
  const result=k=>source[k].won;
  const admission=result('combined')-result('rhythm')-result('seats')+result('neither');
  const predecessor=take('U888b-growth');
  assert.equal(predecessor.links.at(-1).id,'L27');
  const added=extra.declarations.filter(t=>!prior.declarations.some(v=>v.version===t.version));
  const opened=extra.proofs.filter(t=>!prior.proofs.some(v=>v.id===t.id));
  const newFiles=extra.files.filter(t=>!prior.files.some(v=>v.path===t.path)).map(t=>t.path);
  assert.deepEqual(unique(opened.map(t=>t.id)),paths);
  assert.equal(added.length,2);
  return {prior:prior.cohort.archive,extra,predecessor:digest(predecessor),comparison:{newFiles,added,opened,declared,consulted,admission,
    old:prior.proofs.map(t=>[t.id,t.uses]),next:extra.proofs.map(t=>[t.id,t.uses]),
    same:continued.length,totals:now.totals,changed},links,inverse};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
