// Public, deliberately open diagnostic only. Never import this reader
// into the student or point it at an unobserved evaluation cohort.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {check,digest,read,save} from './harness.mjs';
import {validate} from './replay.mjs';
import {codeAudit} from './graduate-test.mjs';

export function latency(values){
  if(!values.length)return null;
  assert(values.every(t=>Number.isSafeInteger(t)&&t>=0));
  const ordered=[...values].sort((a,b)=>a-b);
  const rank=p=>ordered[Math.ceil(p*ordered.length)-1];
  return {n:values.length,meanUs:Math.round(values.reduce((a,b)=>a+b,0)/values.length),
    p50Us:rank(.5),p95Us:rank(.95),p99Us:rank(.99),peakUs:rank(1)};
}
export function commonPrefix(paths){
  const max=Math.min(...paths.map(p=>p.length));
  let n=0;
  while(n<max&&paths.every(p=>digest(p[n])===digest(paths[0][n])))n++;
  return n;
}
function single(dir,code){
  const {rows}=read(join(dir,'panel.json.gz'));
  assert.equal(rows.length,1);const [row]=rows;
  assert.equal(row.code,code);check(row);
  const {receipt:r,sha256}=read(join(dir,code+'.json.gz'));
  assert.equal(sha256,digest(r));assert.equal(row.receipt,sha256);
  assert.equal(r.summary.mode,'gsa-only');assert.equal(r.summary.authority,0);
  assert.equal(digest(r.unified.decisions),row.audit);
  assert.equal(r.unified.decisionUs.length,row.steps.length);
  const {budgets,memoryDigest,opening,seed,view,source,fingerprint,node,modules}=r;
  const match={code,budgets,memoryDigest,opening,seed,view,source,fingerprint,node,modules};
  return {row,match,r};
}
export async function compare(code,dirs){
  assert(dirs.length>=2);
  const arms=dirs.map(d=>single(d,code)),rows=arms.map(t=>t.row);
  const {match}=arms[0];
  for(const a of arms)assert.deepEqual(a.match,match);
  const audit=codeAudit(process.cwd(),match.source,arms.flatMap(a=>a.r.factorModules));
  assert.deepEqual(audit.literalMatches,[]);
  const common=commonPrefix(rows.map(r=>r.steps));
  const proof=await validate(rows);
  const panels=arms.map(({row,r},i)=>{
    const {decisionUs,decisions,knowledge}=r.unified;
    const plans=decisions.map(d=>d.modeling?.question?.participantPlan);
    const {policy,won,state,cpuUs,peakKiB}=row;
    const {physical,reached,count}=proof.runs[i];
    return {policy,won,state,cpuUs,peakKiB,physical,reached,count,
      all:latency(decisionUs),prefix:latency(decisionUs.slice(0,common)),
      byLevel:match.budgets.map((_,j)=>latency(decisionUs.filter((_,k)=>row.steps[k].level===j+1))),
      planned:latency(decisionUs.filter((_,k)=>plans[k]?.cost>0)),
      reused:latency(decisionUs.filter((_,k)=>plans[k]?.cost===0)),participants:knowledge.factored.participants};
  });
  return {summary:{match,audit,common,panels,replay:digest(proof)},packet:{rows,proof,
    durations:arms.map(a=>a.r.unified.decisionUs)}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [code,path,...dirs]=process.argv.slice(2);
  const {summary,packet}=await compare(code,dirs);
  save(path+'.json',summary);
  save(path+'.json.gz',packet);
  console.log(summary.panels.map(p=>[p.policy,p.won,p.count,p.all.p95Us]));
}
