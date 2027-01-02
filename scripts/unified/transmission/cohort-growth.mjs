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
export const asset=root+'U884d-growth.json.gz';
export function growth(){
  const classic=take('U878b-cross'),prior=take('U882b-growth').extra;
  assert.equal(digest(take('U882b-general').items.filter(t=>t.arm==='active').map(t=>t.result.hash)),
    digest(prior.cohort.results.map(t=>t.commands)));
  const now=auditSet('U884d','cohorts');
  const extra=snapshot('U884c',now.source,'U884d',take('U836b-affinities'),now,classic);
  for(const k of ['catalog','declared'])assert.equal(digest(extra[k]),digest(prior[k]));
  const continued=extra.cohort.results.filter((t,i)=>t.commands===prior.cohort.results[i].commands);
  const changed=extra.cohort.results.filter(t=>!continued.includes(t));
  assert.deepEqual(changed.map(t=>t.id),['DAME']);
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
  const control=take('U884d-cases');
  verify(control);
  assert.equal(control.index.source,now.source);
  const get=(arm,code)=>control.items.find(t=>t.arm===arm&&t.result.code===code).result;
  const applications=now.starts.filter(t=>t.course.includes('inventory'));
  assert.deepEqual(applications.map(t=>t.code),['DAME']);
  const growing=applications[0],other=now.starts.find(t=>t.code==='STCK');
  assert.equal(growing.rows.length,growing.won);
  const entrant=growing.rows[0].methods[0];
  const shared=now.starts.filter(t=>t.course.includes('contact')).map(t=>t.code).sort();
  assert.deepEqual(shared,['DAME','STCK']);
  const contact=(label)=>now.declarations.rows.find(t=>t.label===label);
  const links=[];
  // These directed links are historical development hypotheses. Count
  // the receiving games only once even if both causes are necessary.
  for(const [origin,label,target,arm,claim]of [
    ['STCK','contact/erode','DAME','onlypush','recipient leaves when its last capacity is spent'],
    ['STCK','contact/displace','DAME','onlyloss','initiator can occupy a different free site'],
    ['DAME','inventory/conform','CONN','previous','no matching external register established'],
    ['DAME','passage/through','STCK','previous','no marginal change in the prior path']
  ]){
    const card=contact(label),base=get('combined',target),ref=get(arm,target);
    const active=target===growing.code;
    assert(card?.active);
    if(active){
      assert.equal(prior.declarations.find(t=>t.label===label).version,card.version);
      assert(other.course.includes('contact'));
      assert.equal(base.won-ref.won,6);
    }else assert.equal(base.hash,ref.hash);
    links.push({id:'L'+(15+links.length),origin,token:label,target,claim,
      version:card.version,parent:card.definition.parent,provided:'explicit',independent:false,
      reverse:'N3 untested',links:active?[entrant.id]:[],baseline:base.hash,spent:describe([base]).spent,
      contrasts:[{arm,delta:base.won-ref.won,first:contrastOf(base,ref).first??null,
        trajectory:ref.hash,spent:describe([ref]).spent}]});
  }
  // Isolate execution-level effects from the formal recognition gate.
  const source=control.report.combined.source;
  const result=k=>source[k].won;
  const interaction=result('combined')-result('onlypush')-result('onlyloss')+result('nocommon');
  const admission=result('combined')-result('record')-result('movement')+result('neither');
  const predecessor=take('U882b-growth');
  assert.equal(predecessor.links.at(-1).id,'L14');
  const added=extra.declarations.filter(t=>!prior.declarations.some(v=>v.version===t.version));
  const opened=extra.proofs.filter(t=>!prior.proofs.some(v=>v.id===t.id));
  const newFiles=extra.files.filter(t=>!prior.files.some(v=>v.path===t.path)).map(t=>t.path);
  assert.equal(opened.length,1);
  assert.equal(opened[0].id,entrant.id);
  assert.equal(added.length,3);
  return {prior:prior.cohort.archive,extra,predecessor:digest(predecessor),comparison:{newFiles,added,opened,shared,admission,interaction,
    old:prior.proofs.map(t=>[t.id,t.uses]),next:extra.proofs.map(t=>[t.id,t.uses]),
    same:continued.length,totals:now.totals,changed},links,inverse};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
