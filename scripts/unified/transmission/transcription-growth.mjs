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
export const asset=root+'U888b-growth.json.gz';
export function growth(){
  const classic=take('U878b-cross'),prior=take('U886b-growth').extra;
  assert.equal(digest(take('U886b-general').items.filter(t=>t.arm==='active').map(t=>t.result.hash)),
    digest(prior.cohort.results.map(t=>t.commands)));
  const now=auditSet('U888b','transcriptions');
  const extra=snapshot('U888a',now.source,'U888b',take('U836b-affinities'),now,classic);
  for(const k of ['catalog','declared'])assert.equal(digest(extra[k]),digest(prior[k]));
  const continued=extra.cohort.results.filter((t,i)=>t.commands===prior.cohort.results[i].commands);
  const changed=extra.cohort.results.filter(t=>!continued.includes(t));
  assert.deepEqual(changed.map(t=>t.id),['SC25']);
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
  const control=take('U888b-cases');
  verify(control);
  assert.equal(control.index.source,now.source);
  const get=(arm,code)=>control.items.find(t=>t.arm===arm&&t.result.code===code).result;
  const applications=now.starts.filter(t=>t.course.includes('transcription'));
  assert.deepEqual(applications.map(t=>t.code),['SC25']);
  const example=applications[0];
  assert(example.rows.every(r=>r.methods.length===1));
  const paths=unique(example.rows.map(r=>r.methods[0].id));
  const declared=now.starts.filter(t=>t.course.includes('equivalence')).map(t=>t.code);
  assert.deepEqual(declared,['DAME','LS19','LS20','SC25']);
  const consulted=[];
  for(const k of ['combined','input','literal']){
    const t=get(k,'SC25'),u=t.events[0].proof.acquisition,q=u.consultation?.proof;
    const r=t.events.find(e=>e.proof.acquisition?.program?.carried===3);
    consulted.push({arm:k,permitted:!!q?.permission,source:q?.path??[],
      provided:u.eligible.includes('transformation'),formed:r?.proof.acquisition?.program?.anticipated??null});
  }
  assert.deepEqual(consulted.map(t=>[t.permitted,t.provided,!!t.formed]),[[true,true,true],[true,false,false],[false,true,false]]);
  const declaration=label=>now.declarations.rows.find(t=>t.label===label);
  const links=[];
  for(const [origin,label,target,arm,claim]of [
    ['U852','equivalence/quotient','SC25','literal','scale equivalence permits a query for transposition'],
    ['U852','equivalence/quotient','DAME','literal','the same premise also permits comparison with a reduced register'],
    ['SC25','transcription/submit','DAME','previous','no new intervention on the recorded groups'],
    ['SC25','transformation/recompose','STCK','previous','no new intervention on the recorded network'],
    ['SC25','transcription/submit','CONN','previous','no new intervention on the recorded sequences']
  ]){
    const card=declaration(label),base=get('combined',target),ref=get(arm,target);
    assert(card?.active);
    const active=arm==='literal';
    if(active){
      assert.equal(prior.declarations.find(t=>t.label===label).version,card.version);
      assert.equal(base.won-ref.won,6);
      assert(base.events[0].proof.acquisition.consultation.proof.permission);
      assert(!ref.events[0].proof.acquisition.consultation.proof.permission);
    }else assert.equal(base.hash,ref.hash);
    links.push({id:'L'+(23+links.length),origin,token:label,target,claim,
      version:card.version,parent:card.definition.parent,provided:'explicit',independent:false,
      reverse:'N3 untested',links:[],conditionalUse:active?'necessary for consultation under the supplied bridge':'no change',
      baseline:base.hash,spent:describe([base]).spent,
      contrasts:[{arm,delta:base.won-ref.won,first:contrastOf(base,ref).first??null,
        trajectory:ref.hash,spent:describe([ref]).spent}]});
  }
  const source=control.report.combined.source;
  const result=k=>source[k].won;
  const admission=result('combined')-result('effects')-result('input')+result('neither');
  const predecessor=take('U886b-growth');
  assert.equal(predecessor.links.at(-1).id,'L22');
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
