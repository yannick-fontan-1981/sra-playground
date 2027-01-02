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
export const asset=root+'U882b-growth.json.gz';
export function growth(){
  const classic=take('U878b-cross'),prior=take('U880b-inventory').b;
  assert.equal(digest(classic.input.baseline.starts.map(t=>t.seal)),
    digest(prior.cohort.results.map(t=>t.commands)));
  const now=auditSet('U882b','series');
  const extra=snapshot('U882a',now.source,'U882b',take('U836b-affinities'),now,classic);
  for(const k of ['catalog','declared'])assert.equal(digest(extra[k]),digest(prior[k]));
  const continued=extra.cohort.results.filter((t,i)=>t.commands===prior.cohort.results[i].commands);
  const changed=extra.cohort.results.filter(t=>!continued.includes(t));
  assert.deepEqual(changed.map(t=>t.id),['STCK']);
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
  const control=take('U882b-cases');
  verify(control);
  assert.equal(control.index.source,now.source);
  const get=(arm,code)=>control.items.find(t=>t.arm===arm&&t.result.code===code).result;
  const applications=now.starts.filter(t=>t.course.includes('reciprocity'));
  assert.deepEqual(applications.map(t=>t.code),['STCK']);
  const growing=applications[0];
  assert.equal(growing.rows.length,growing.won);
  const entrant=growing.rows[0].methods[0];
  const link=(id,origin,token,target,arms,claim)=>{
    const base=get('combined',target);
    const serial=now.declarations.rows.find(t=>t.label===token);
    const forerunner=classic.input.baseline.declarations.rows.find(t=>t.label===token);
    if(origin!==growing.code){
      assert.equal(serial.version,forerunner.version);
      assert(classic.input.baseline.starts.find(t=>t.code===origin).course.includes(token.split('/')[0]));
    }
    const contrasts=arms.map(arm=>{
      const ref=get(arm,target),diff=contrastOf(base,ref);
      return {arm,delta:base.won-ref.won,first:diff.first??null,
        trajectory:ref.hash,spent:describe([ref]).spent};
    });
    return {id,origin,token,version:serial.version,parent:serial.definition.parent,target,claim,
      links:target===growing.code?[entrant.id]:[],provided:'explicit',independent:false,
      reverse:'N3 untested',baseline:base.hash,spent:describe([base]).spent,contrasts};
  };
  const links=[
    link('L11','CATR','expression/relative-axis','STCK',['noaxis','reversed'],'supplied bridge, local calibration required'),
    link('L12','SEQN','succession/ordered','STCK',['noorder','backward'],'supplied bridge, direction of reading required'),
    ...['DAME','CONN'].map((to,i)=>link('L'+(13+i),'STCK','reciprocity/common',to,
      ['previous','single'],'not grounded, no interpretation selected'))
  ];
  const added=extra.declarations.filter(t=>!prior.declarations.some(v=>v.version===t.version));
  const opened=extra.proofs.filter(t=>!prior.proofs.some(v=>v.id===t.id));
  const newFiles=extra.files.filter(t=>!prior.files.some(v=>v.path===t.path)).map(t=>t.path);
  assert.equal(opened.length,1);
  assert.equal(opened[0].id,entrant.id);
  assert.equal(added.length,3);
  for(const t of links){
    assert(t.contrasts.every(v=>v.delta===(t.links.length?6:0)));
  }
  const {combined,reply,effects,neither}=control.report.combined.source;
  const interaction=combined.won-reply.won-effects.won+neither.won;
  return {prior:prior.cohort.archive,extra,comparison:{newFiles,added,opened,interaction,
    old:prior.proofs.map(t=>[t.id,t.uses]),next:extra.proofs.map(t=>[t.id,t.uses]),
    same:continued.length,totals:now.totals,changed},links,inverse};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
