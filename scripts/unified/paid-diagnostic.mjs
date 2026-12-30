// Compare two already replayed public diagnostic runs at the point
// where the new reasoning first changed an actual command.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest} from './harness.mjs';

export function differences(before,after){
  const n=Math.min(before.length,after.length);
  const same=(i,j)=>digest(before[i])===digest(after[j]);
  let prefix=0,suffix=0;
  while(prefix<n&&same(prefix,prefix))prefix++;
  while(suffix<n-prefix&&same(before.length-1-suffix,after.length-1-suffix))suffix++;
  return {prefix,suffix,left:before.slice(prefix,before.length-suffix),right:after.slice(prefix,after.length-suffix)};
}
function verified(dir){
  const {rows,manifest}=read(join(dir,'panel.json.gz'));
  assert.equal(rows.length,1);
  const r=rows[0],proof=read(join(dir,'checked.json.gz'));
  const live=read(join(dir,r.code+'.json.gz')).receipt.unified;
  assert.equal(proof.runs.length,1);assert.equal(proof.runs[0].hash,r.hash);
  assert.equal(r.hash,digest(r.steps));assert.equal(r.steps.length,proof.executed);
  assert.equal(r.steps.length,live.decisions.length);
  const changes=live.decisions.flatMap(({modeling},i)=>{
    const inquiry=modeling?.question?.paidInquiry;
    if(!inquiry)return [];
    const step=r.steps[i],prior=r.steps[i-1];
    return [{i,level:step.level,issued:step.action,earlier:prior?.action,proof:inquiry}];
  });
  const tally=live.knowledge.factored.paidInquiry;
  assert.equal(tally.checked,changes.length);assert.equal(tally.interrupted,0);
  const counts=[...Map.groupBy(r.steps,t=>t.level).values()].map(t=>t.length);
  return {steps:r.steps,report:{code:r.code,opening:r.opening,finished:r.finished,levels:r.won,hash:r.hash,
    fingerprint:manifest.fingerprint,policy:manifest.policy,counts,tally,changes}};
}
export function main(base,trial,tag){
  const left=verified(base),right=verified(trial);
  for(const k of ['code','opening','fingerprint'])assert.equal(left.report[k],right.report[k]);
  assert.equal(left.report.tally.used,0);
  const difference=differences(left.steps,right.steps);
  if(right.report.changes.length)assert.equal(right.report.changes[0].i,difference.prefix);
  const {prefix,suffix}=difference;
  const examples={left:difference.left.slice(0,8),right:difference.right.slice(0,8)};
  const key=(r,k)=>r.steps.slice(k).map(t=>({action:t.action,point:t.point}));
  const sameSuffix=(a,b)=>{
    let n=0;while(n<Math.min(a.length,b.length)&&digest(a.at(-1-n))===digest(b.at(-1-n)))n++;return n;
  };
  const tail=sameSuffix(key(left,prefix),key(right,prefix));
  const result={scope:'Exposed development only, two complete autonomous public replays',
    control:left.report,trial:right.report,prefix,suffix,sameCommandsAtEnd:tail,examples};
  assert(/^U[0-9]+[a-z]$/.test(tag));
  if(process.argv.includes('--save'))save(evidence+tag+'-diagnostic-pair.json',result);
  console.log(tag,prefix,suffix,tail,left.report.counts,right.report.counts);
}
if(import.meta.main)main(...process.argv.slice(2));
