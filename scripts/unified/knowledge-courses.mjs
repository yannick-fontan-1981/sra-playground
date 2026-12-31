// Disclosed departures of U629a only. No attachment to the graduate test.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {join,resolve} from 'node:path';
import {read,save,digest,sum} from './harness.mjs';
import {play,referenceReader} from './continuous-play.mjs';
import {settings} from './knowledge-pair.mjs';
import {cohort} from './coupling-comparison.mjs';
import {subset} from './condition-admissions.mjs';
import {studies} from './isolated-roles.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {chooseCourse} from '../../src/gsa/factors/course-sufficiency.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';

export const release='00880169764c15387d6be7b65f6103d2283ab306';
const rules={...settings,exportPlan:true};
const verify=root=>{
  const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git('rev-parse','HEAD'),release);
  assert.equal(git('status','--porcelain'),'');
};
const prior=()=>read('docs/unified/evidence/U629a-pair.json.gz');
export function auditProposal(candidate){
  const {command:c,proof:p}=candidate;
  const {trajectory:q}=p;
  assert.equal(q.ops.length,p.project.length);
  assert.deepEqual(q.lawDomains,p.laws);
  const d=q.ops[0];
  assert(agrees(c,d<0?{d:6,p:q.centers[q.agents[-d-1]]}:{d}));
}
export async function opening(root,codes){
  root=resolve(root);
  assert(codes.length&&codes.every(c=>cohort.includes(c)&&subset('development').includes(c)));
  assert.equal(codes.length,new Set(codes).size);
  verify(root);
  return (await import(pathToFileURL(join(root,'src/gsa/knowledge/atlas/learner.mjs')))).createLearner;
}
export async function integrity(root,codes){
  const create=await opening(root,codes);
  const known=prior().records,records=[];
  for(const code of codes){
    const row=await play(code,{mode:'solo',factory:()=>create(rules)});
    const source=known.find(t=>t.code===code).solo;
    assert.equal(row.hash,source.hash);
    assert.equal(row.opening,source.opening);
    assert.equal(row.won,source.won);
    for(const item of row.decisions){
      assert.equal(digest(item.before),item.commitment);
      auditProposal(item.before.candidate);
    }
    records.push({code,proof:row.proof,hash:row.hash,opening:row.opening,won:row.won,steps:row.steps.length});
    console.log('plan',code,row.won,row.steps.length);
  }
  verify(root);
  return {release,rules,records};
}

const arms=['observe','certified','declared'];
export async function compare(root,codes,{conditions=arms,prepare}={}){
  const create=await opening(root,codes);
  const known=prior().records,records=[];
  for(const code of codes){
    const old=known.find(t=>t.code===code);
    const item={code};
    for(const arm of conditions){
      const original=studies.staging.ordinary;
      const base=new CoupledOperations(undefined,{...original});
      const experiment=prepare?.(base,arm);
      const incumbent=()=>{
        const reader=referenceReader(original,base);
        return experiment?.observe(reader)??reader;
      };
      const times=[];
      const consult=input=>{
        const start=performance.now();
        const r=experiment?experiment.consult(input):
          chooseCourse({...input,model:base.model,path:base.plan?.path,
          allowance:base.budget.branches},arm);
        assert(r.cost<=base.budget.branches);
        base.budget.branches-=r.cost;
        times.push(performance.now()-start);
        return r;
      };
      const row=await play(code,{mode:'vacant',factory:()=>create(rules),incumbent,consult});
      if(arm==='observe')assert.equal(row.hash,old.vacant.hash);
      let count=0,peak=0;
      const conflicts=[];
      for(const [i,d]of row.decisions.entries()){
        assert.equal(digest(d.before),d.commitment);
        const {candidate,ordinary,comparison:r,selected}=d.before;
        assert.equal(r.prefer,selected);
        if(candidate)auditProposal(candidate);
        count+=r.cost;peak=Math.max(peak,r.cost);
        if(ordinary&&candidate&&!agrees(ordinary.command,candidate.command)){
          conflicts.push({at:i+1,receipt:d.commitment,original:ordinary.command,
            proposed:candidate.command,actual:row.steps[i].action,comparison:r,
            phase:ordinary.proof.phase,alternative:candidate.proof.project.intent,
            credit:d.credit,learned:d.replyA?.left<d.replyA?.prior,
            answer:d.replyB?.roleTest,...experiment&&{result:experiment.receipts(i+1,row.decisions)},
            nextCredit:row.proof.reached.find(n=>n>=i+1)});
        }
      }
      times.sort((a,b)=>a-b);
      item[arm]={opening:row.opening,hash:row.hash,proof:row.proof,won:row.won,steps:row.steps.length,
        cpuUs:row.cpuUs,conflicts,transitions:count,peak,
        ms:sum(times),maxMs:times.at(-1)??0,p95Ms:times[Math.ceil(times.length*.95)-1]??0};
      console.log(code,arm,row.won,row.steps.length,count,conflicts.filter(x=>x.comparison.prefer).length);
    }
    records.push(item);
  }
  verify(root);
  return {release,rules,records};
}
export function validate(parts,identities,conditions=arms){
  const old=prior().records;
  for(const p of [...parts,identities]){
    assert.equal(p.release,release);assert.deepEqual(p.rules,rules);
  }
  const records=parts.flatMap(p=>p.records).sort((a,b)=>a.code.localeCompare(b.code));
  for(const list of [identities.records,records])assert.deepEqual(
    list.map(r=>r.code).sort(),cohort.slice().sort());
  const total={};
  let checked=0;
  for(const item of identities.records){
    const previous=old.find(q=>q.code===item.code).solo;
    assert.equal(item.hash,previous.hash);
    assert.equal(item.steps,previous.steps);
    assert.equal(item.hash,item.proof.hash);
    assert.equal(item.proof.count,item.steps);
    checked+=item.steps;
  }
  for(const k of conditions){
    const rows=records.map(r=>r[k]);
    let additional=0,lost=0,novel=0;
    for(const [i,r]of rows.entries()){
      const code=records[i].code,prev=old.find(t=>t.code===code);
      assert.equal(r.proof.code,code);
      assert.equal(r.proof.view,'native');
      assert.equal(r.hash,r.proof.hash);
      assert.equal(r.steps,r.proof.count);
      assert.equal(r.won,r.proof.won);
      assert.equal(r.opening,prev.reference.opening);
      if(k==='observe')assert.equal(r.hash,prev.vacant.hash);
      additional+=Math.max(0,r.won-prev.vacant.won);
      lost+=Math.max(0,prev.vacant.won-r.won);
      novel+=Math.max(0,r.won-Math.max(prev.reference.won,prev.solo.won));
      checked+=r.steps;
    }
    const conflicts=rows.flatMap(r=>r.conflicts);
    total[k]={won:sum(rows,r=>r.won),steps:sum(rows,r=>r.steps),additional,lost,novel,
      conflicts:conflicts.length,offered:conflicts.filter(x=>x.comparison.prefer).length,
      projections:sum(rows,r=>r.transitions),peak:Math.max(...rows.map(r=>r.peak)),
      cpuUs:sum(rows,r=>r.cpuUs),maxMs:Math.max(...rows.map(r=>r.maxMs))};
  }
  return {release,rules,records,identities:identities.records,total,checked,
    scope:'Ten disclosed departures. Identity check of the learner and three joint treatments. No unseen worlds.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dest,root,mode,...rest]=process.argv.slice(2);
  const output=root==='merge'?validate(rest.map(read),read(mode)):
    await (mode==='identity'?integrity:compare)(root,rest.length?rest:cohort);
  save(dest,output);if(output.total)console.log(output.total,output.checked);
}
