// Paired examiner. The same click can be justified by two different
// witnesses. Check both the selected sites and the prior explanation.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './nested-collections.mjs';
import {execute,reference} from './matched.mjs';
import {by} from './impact.mjs';
import {general as inherited,targeted as earlier} from './collection-results.mjs';

const source='7e324fbfd7ac9c31c0361dba9e41881dc9fbb1bf';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U896d-'+k+'.json.gz');
const previous='docs/unified/evidence/U895b-general.json.gz';
const frozen='docs/unified/evidence/U896b-general.json.gz';
function trace(r){
  return r.events.map((event,i)=>{
    const {opportunity:o,realized:p}=event.proof.acquisition;
    const w=o.witnesses[p.index];
    const a=o.match.retained[0];
    const prev=a?r.events[i-1].proof.acquisition:null;
    return {at:i+1,content:w.region,evidence:w.extent,mark:w.attention,
      prior:a?prev.opportunity.witnesses[a.from].extent:null,
      chosen:a?a.from===prev.realized.index:null,from:p.guess};
  });
}
const changed=(a,b,field)=>a.flatMap((t,i)=>String(t[field])===String(b[i][field])?[]:[i+1]);
export function targeted(s){
  earlier(s,contrast,true);
  const row=k=>by(s.groups,k,'MEMO');
  const site=trace(row('combined')),old=trace(row('outer'));
  const reads={};
  for(const k of ['combined','outer','unmarked','outerblind']){
    const t=row(k),path=trace(t);
    assert.deepEqual(t.steps,row('combined').steps);
    reads[k]={mask:changed(path,site,'evidence'),origin:changed(path,site,'prior'),role:changed(path,site,'chosen'),
      viaMark:path.filter(v=>v.from==='unique-salience'&&v.prior).length};
  }
  assert.deepEqual(reads.outer.mask,[1,2,3,4,5,6]);
  assert.deepEqual(reads.outer.origin,[2,3,4,5,6]);
  assert.deepEqual(reads.outer.role,[3,4,5,6]);
  assert.deepEqual(reads.unmarked.origin,[]);
  assert.equal(reads.unmarked.viaMark,0);
  assert.equal(reads.outer.viaMark,5);
  s.report.combined.linkAudit={reads,site,old};
}
export function general(s){
  inherited(s,true);
  const prior=reference(frozen);
  for(const r of s.groups.get('active'))assert.deepEqual(r.steps,prior.get(r.code).steps);
  s.report.active.unchangedFromExterior=prior.size;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
