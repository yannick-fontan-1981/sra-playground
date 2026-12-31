// Compare proposed effects at a disagreement. This experiment has no
// link to the sealed examiner. Its entire cohort is already disclosed.
import assert from 'node:assert/strict';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {read,save,sum,digest} from './harness.mjs';
import {knowledgeRelease,settings,verify} from './knowledge-pair.mjs';
import {cohort} from './coupling-comparison.mjs';
import {subset} from './condition-admissions.mjs';
import {play,referenceReader} from './continuous-play.mjs';
import {studies} from './isolated-roles.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {compareEffects,preferAlternative,consultationLimit} from '../../src/gsa/factors/consult-effects.mjs';

const arms={passive:{passive:true},joint:{},unprotected:{unprotected:true}};
async function run(code,createLearner,options){
  const original=studies.staging.ordinary;
  const base=new CoupledOperations(undefined,{...original});
  const incumbent=()=>referenceReader(original,base);
  const factory=()=>createLearner({...settings,direct:!!options.direct});
  const samples=[];
  const consult=input=>{
    const from=performance.now();
    const allowance=Math.min(consultationLimit,base.budget.branches);
    const effect=compareEffects({...input,model:base.model,limit:allowance});
    assert(effect.cost>=0&&effect.cost<=allowance);
    base.budget.branches-=effect.cost;
    const prefer=preferAlternative(effect,options);
    samples.push(performance.now()-from);
    return {...effect,prefer};
  };
  const row=await play(code,{mode:'vacant',factory,incumbent,consult});
  const conflicts=[],counts={};
  let calls=0,peak=0;
  for(const [i,d]of row.decisions.entries()){
    const {comparison:x,candidate:a,ordinary:b,selected}=d.before;
    assert.equal(digest(d.before),d.commitment);
    assert.equal(selected,x.prefer);
    assert.equal(row.steps[i].action,(selected?a:b).command.d);
    counts[x.status]=(counts[x.status]??0)+1;
    calls+=x.cost;peak=Math.max(peak,x.cost);
    if(a&&b&&x.status!=='same'){
      conflicts.push({at:i+1,commitment:d.commitment,reader:a.command,incumbent:b.command,
        phase:b.proof.phase,intent:a.proof.project.intent,comparison:x,
        actual:row.steps[i].action,credit:d.credit,
        answer:d.replyB?.roleTest,left:d.replyB?.remaining,revision:d.replyA?.status,
        distinct:d.replyA?.left<d.replyA?.prior,continuation:d.replyA?.continued,
        nextCredit:row.proof.reached.find(k=>k>=i+1)});
    }
  }
  samples.sort((a,b)=>a-b);
  return {won:row.won,hash:row.hash,steps:row.steps.length,proof:row.proof,finished:row.finished,
    cpuUs:row.cpuUs,counts,conflicts,calls,peak,ms:sum(samples),
    maxMs:samples.at(-1)??0,p95Ms:samples[Math.ceil(samples.length*.95)-1]??0};
}
export async function exchange(root,codes=cohort){
  assert(codes.length&&codes.every(c=>cohort.includes(c)&&subset('development').includes(c)));
  assert.equal(codes.length,new Set(codes).size);
  root=resolve(root);verify(root);
  const {createLearner}=await import(pathToFileURL(join(root,'src/gsa/knowledge/atlas/learner.mjs')));
  const prior=read('docs/unified/evidence/U629a-pair.json.gz');
  assert.equal(knowledgeRelease,prior.knowledgeRelease);
  const records=[];
  for(const code of codes){
    const item={code};
    const old=prior.records.find(r=>r.code===code);
    for(const [arm,options]of Object.entries(arms)){
      const r=item[arm]=await run(code,createLearner,options);
      if(arm==='passive')assert.equal(r.hash,old.vacant.hash);
      r.extra=r.won-Math.max(old.reference.won,old.solo.won);
      console.log(code,arm,r.won,r.steps,r.conflicts.length,r.calls);
    }
    records.push(item);
  }
  verify(root);
  return {knowledgeRelease,settings,records};
}
export function unite(parts){
  for(const item of parts){
    assert.equal(item.knowledgeRelease,knowledgeRelease);
    assert.deepEqual(item.settings,settings);
  }
  const records=parts.flatMap(p=>p.records).sort((a,b)=>a.code.localeCompare(b.code));
  assert.deepEqual(records.map(r=>r.code),cohort.slice().sort());
  const total={};
  for(const arm of Object.keys(arms)){
    const rows=records.map(r=>r[arm]);
    for(const [i,r]of rows.entries()){
      assert.equal(r.hash,r.proof.hash);
      assert.equal(r.steps,r.proof.count);
      assert.equal(r.won,r.proof.won);
      assert.equal(r.proof.code,records[i].code);
      assert.equal(r.proof.view,'native');
      assert.equal(sum(Object.values(r.counts)),r.steps);
      assert(r.peak<=consultationLimit);
    }
    const conflicts=rows.flatMap(x=>x.conflicts);
    total[arm]={won:sum(rows,r=>r.won),steps:sum(rows,r=>r.steps),extra:sum(rows,r=>r.extra),
      disagreements:conflicts.length,interventions:conflicts.filter(t=>t.comparison.prefer).length,
      projections:sum(rows,r=>r.calls),peak:Math.max(...rows.map(r=>r.peak)),
      maxMs:Math.max(...rows.map(r=>r.maxMs)),cpuUs:sum(rows,r=>r.cpuUs)};
  }
  return {knowledgeRelease,settings,records,total,checked:sum(Object.values(total),r=>r.steps),
    scope:'Opening cohort only. Both readers form proposals from public input, independently. No external gain.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dest,root,...codes]=process.argv.slice(2);
  const output=root==='merge'?unite(codes.map(read)):await exchange(root,codes.length?codes:undefined);
  save(dest,output);
  if(output.total)console.log(output.total);
}
