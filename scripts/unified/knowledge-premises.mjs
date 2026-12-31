// Fixed proposals on the already disclosed cohort; no new intervention.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest} from './harness.mjs';
import {play,referenceReader} from './continuous-play.mjs';
import {settings} from './knowledge-pair.mjs';
import {opening,release,auditProposal} from './knowledge-courses.mjs';
import {cohort} from './coupling-comparison.mjs';
import {studies} from './isolated-roles.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';
import {contrasts} from '../../src/gsa/factors/contrast-projects.mjs';

export async function explain(root,codes){
  const create=await opening(root,codes);
  const prior=read('docs/unified/evidence/U632a-courses.json.gz');
  assert.equal(prior.release,release);
  const records=[];
  for(const code of codes){
    const base=new CoupledOperations(undefined,{...studies.staging.ordinary});
    const incumbent=()=>referenceReader(studies.staging.ordinary,base);
    const factory=()=>create({...settings,exportPlan:true});
    const consult=({ordinary,candidate,menu,remaining})=>{
      if(!candidate||!ordinary||agrees(candidate.command,ordinary.command))
        return {prefer:!!candidate&&!ordinary};
      const test=contrasts(base.model,candidate.proof.trajectory,menu,remaining);
      return {prefer:false,test};
    };
    const row=await play(code,{mode:'vacant',factory,incumbent,consult});
    const old=prior.records.find(t=>t.code===code).observe;
    assert.equal(row.hash,old.hash);
    const conflicts=[];
    for(const [i,d]of row.decisions.entries()){
      const {comparison:{test},candidate}=d.before;
      if(!test)continue;
      assert.equal(digest(d.before),d.commitment);
      auditProposal(candidate);
      assert.equal(test.original.status,old.conflicts.find(c=>c.at===i+1).comparison.alternative.status);
      conflicts.push({at:i+1,commitment:d.commitment,test});
      console.log(code,i+1,test.status,test.shared,test.proposed,test.original.status,
        test.goal?.status,test.tests.length,...['movement','joint'].map(k=>test.tests.filter(t=>t[k]?.status==='common').length),test.cost);
    }
    assert.equal(conflicts.length,old.conflicts.length);
    records.push({code,proof:row.proof,hash:row.hash,steps:row.steps.length,conflicts});
  }
  await opening(root,codes);
  return {release,records};
}
export function combine(parts){
  const records=parts.flatMap(p=>p.records).sort((a,b)=>a.code.localeCompare(b.code));
  assert(parts.every(t=>t.release===release));
  assert.deepEqual(records.map(r=>r.code),cohort.slice().sort());
  for(const r of records){
    assert.equal(r.proof.count,r.steps);assert.equal(r.proof.hash,r.hash);
    assert.equal(r.proof.code,r.code);assert.equal(r.proof.view,'native');
  }
  const tests=records.flatMap(r=>r.conflicts.map(t=>t.test));
  return {release,records,checked:sum(records,r=>r.steps),projections:sum(tests,r=>r.cost),
    scope:'Offline comparisons on the unchanged trajectories of ten disclosed departures. Revised premises are hypothetical.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dest,root,...rest]=process.argv.slice(2);
  const output=root==='merge'?combine(rest.map(read)):await explain(root,rest.length?rest:cohort);
  save(dest,output);if(output.checked)console.log(output.checked,output.projections);
}
