// Examiner. Extend U878 without replacing the earlier clues or counting
// unobserved later levels as independently confirmed analogies.
import assert from 'node:assert/strict';
import {read,digest} from '../harness.mjs';
import {auditSet} from './cross-readings.mjs';
import {snapshot} from './growth-inventory.mjs';
import {contrastOf} from './impact.mjs';
import {describe,verify} from './audit.mjs';

const root='docs/unified/evidence/';
const take=k=>read(root+k+'.json.gz');
const unique=t=>[...new Set(t)].sort();
// Allow a second examiner revision only if it has exactly the same
// isolated files and lesson payload. Each run retains its own provenance.
export function cohort({tag,lesson,release,before,affected}){
  const priorTag=before+'-growth',predecessor=take(priorTag);
  const classic=take('U878b-cross'),prior=predecessor.extra;
  assert.equal(digest(take(before+'-general').items.filter(t=>t.arm==='active').map(t=>t.result.hash)),
    digest(prior.cohort.results.map(t=>t.commands)));
  const now=auditSet(tag,lesson);
  const extra=snapshot(release,now.source,tag,take('U836b-affinities'),now,classic);
  for(const k of ['catalog','declared'])assert.equal(digest(extra[k]),digest(prior[k]));
  const continued=extra.cohort.results.filter((t,i)=>t.commands===prior.cohort.results[i].commands);
  const changed=extra.cohort.results.filter(t=>!continued.includes(t));
  assert.deepEqual(unique(changed.map(t=>t.id)),unique(affected));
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
  // An admission that was already solved in the initial survey can
  // reopen. Keep it visible through subsequent recoveries as well.
  const known=new Set(inverse.map(t=>t.code));
  const pending=new Set([...predecessor.inverse??[],...now.open].map(t=>t.code));
  for(const code of pending){
    if(known.has(code))continue;
    const current=now.starts.find(t=>t.code===code);
    const past=predecessor.inverse?.find(t=>t.code===code);
    const end=now.open.find(t=>t.code===code);
    assert(current&&(end||current.won===current.levels));
    inverse.push({id:past?.id??'R-'+code+'-'+end.level,origin:past?.origin??tag,
      previous:past?.previous??'already solved at the initial survey',code,
      question:past?.question??'why was a preserved solution no longer available?',
      former:past?.former??end.level,at:end?.level??null,after:end?.closing??null,
      observed:end?{left:end.end.left,asked:end.outcomes.asked,selected:end.outcomes.selected}:null,
      trajectory:current.seal,closed:!end});
  }
  assert.deepEqual(unique(inverse.filter(t=>!t.closed).map(t=>t.code)),unique(now.open.map(t=>t.code)));
  const control=take(tag+'-cases');
  verify(control);
  const paired=take(tag+'-general');
  assert.deepEqual(control.room.manifest,paired.room.manifest);
  assert.deepEqual(control.room.arms.combined,paired.room.arms.active);
  const get=(arm,code)=>control.items.find(t=>t.arm===arm&&t.result.code===code).result;
  const declaration=label=>now.declarations.rows.find(t=>t.label===label);
  const added=extra.declarations.filter(t=>!prior.declarations.some(v=>v.version===t.version));
  const opened=extra.proofs.filter(t=>!prior.proofs.some(v=>v.id===t.id));
  const newFiles=extra.files.filter(t=>!prior.files.some(v=>v.path===t.path)).map(t=>t.path);
  const links=[],start=Number(predecessor.links.at(-1).id.slice(1))+1;
  assert(Number.isSafeInteger(start));
  // A contrast can hold in a weakened model only. Always name both
  // arms, preserve a zero or negative effect and record the debit.
  function record(origin,label,target,test,against,claim,delta,assessment){
    const card=declaration(label),base=get(test,target),ref=get(against,target);
    assert(card?.active);
    const old=prior.declarations.find(t=>t.label===label);
    if(old)assert.equal(old.version,card.version);
    assert.equal(base.won-ref.won,delta);
    const id='L'+(start+links.length),same=base.hash===ref.hash;
    if(same)assert.deepEqual(base.steps,ref.steps);
    links.push({id,origin,token:label,target,claim,test,
      version:card.version,parent:card.definition.parent,provided:'explicit',independent:false,
      reverse:'N3 untested here',links:[],conditionalUse:assessment,
      baseline:base.hash,spent:describe([base]).spent,
      contrasts:[{arm:against,delta,same,first:contrastOf(base,ref).first??null,
        trajectory:ref.hash,spent:describe([ref]).spent}]});
  }
  const comparison={newFiles,added,opened,
    old:prior.proofs.map(t=>[t.id,t.uses]),next:extra.proofs.map(t=>[t.id,t.uses]),
    same:continued.length,totals:now.totals,changed};
  const output={prior:prior.cohort.archive,extra,predecessor:digest(predecessor),comparison,links,inverse};
  return {get,record,output,now,control};
}
